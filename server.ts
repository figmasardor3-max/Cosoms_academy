import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Bot } from 'grammy';
import { UpdateDedupStore } from './server/dedupStore.ts';
import { getFirebaseAdmin } from './server/firebaseAdmin.ts';
import { createRateLimiter } from './server/rateLimit.ts';
import { createTelegramBot } from './server/telegramBot.ts';

const VALID_ID_RE = /^[a-zA-Z0-9_\-]+$/;

function timingSafeSecretEquals(provided: string | undefined, expected: string): boolean {
  if (!provided || !expected) return false;
  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function isValidTelegramUpdate(payload: unknown): payload is { update_id: number } {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }
  const candidate = payload as Record<string, unknown>;
  return (
    typeof candidate.update_id === 'number' &&
    Number.isInteger(candidate.update_id) &&
    candidate.update_id > 0
  );
}

function isPermissionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: unknown; message?: unknown };
  return (
    e.code === 7 ||
    e.code === 'permission-denied' ||
    (typeof e.message === 'string' && e.message.includes('PERMISSION_DENIED'))
  );
}

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(process.cwd(), 'dist');
  const hasDistBuild = fs.existsSync(path.join(distDir, 'index.html'));
  const isProd =
    process.env.NODE_ENV === 'production' ||
    Boolean(process.env.RAILWAY_ENVIRONMENT) ||
    (hasDistBuild && process.env.NODE_ENV !== 'development');

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  const adminCtx = getFirebaseAdmin();
  if (adminCtx.initError) {
    console.warn('[Firebase Admin]', adminCtx.initError);
  }

  const apiLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60 });
  const webhookLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 120 });
  const dedupStore = new UpdateDedupStore();

  let botInstance: Bot | null = null;
  let botInitialized = false;

  const getBot = async (): Promise<Bot | null> => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) return null;
    if (!botInstance) {
      const baseUrl =
        process.env.APP_BASE_URL || process.env.APP_URL || `http://localhost:${port}`;
      botInstance = createTelegramBot({ token, baseUrl });
    }
    if (!botInitialized) {
      await botInstance.init();
      botInitialized = true;
    }
    return botInstance;
  };

  // Healthcheck endpoint for Railway & platform probes (zero secrets or PII)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
    });
  });

  // Telegram Webhook endpoint (grammY + secret header + atomic update_id deduplication)
  app.post('/api/telegram/webhook', webhookLimiter, async (req, res) => {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;

    if (!expectedSecret || !botToken) {
      res.status(503).json({ error: 'Telegram-бот не настроен в переменных окружения.' });
      return;
    }

    const providedSecret = req.get('X-Telegram-Bot-Api-Secret-Token');
    if (!timingSafeSecretEquals(providedSecret, expectedSecret)) {
      res.status(401).json({ error: 'Недействительный секретный токен webhook.' });
      return;
    }

    if (!isValidTelegramUpdate(req.body)) {
      res.status(400).json({ error: 'Некорректная структура Telegram Update.' });
      return;
    }

    const updateId = req.body.update_id;
    let acquired = false;
    try {
      acquired = await dedupStore.tryAcquire(updateId, adminCtx.db);
    } catch {
      acquired = await dedupStore.tryAcquire(updateId, null);
    }

    if (!acquired) {
      res.status(200).json({ ok: true, duplicate: true });
      return;
    }

    try {
      const bot = await getBot();
      if (!bot) {
        await dedupStore.releaseOnFailure(updateId, adminCtx.db);
        res.status(503).json({ error: 'Telegram-бот временно недоступен.' });
        return;
      }

      await bot.handleUpdate(req.body as Parameters<Bot['handleUpdate']>[0]);
      await dedupStore.markCompleted(updateId, adminCtx.db);
      res.status(200).json({ ok: true });
    } catch (error) {
      await dedupStore.releaseOnFailure(updateId, adminCtx.db);
      console.error(
        'Telegram webhook processing error:',
        error instanceof Error ? error.message : 'Unknown error'
      );
      res.status(500).json({ error: 'Ошибка обработки обновления.' });
    }
  });

  // Server-side test grading endpoint (verifies ID token + grades against testAnswerKeys via Admin SDK)
  app.post('/api/tests/:testId/submit', apiLimiter, async (req, res) => {
    const authHeader = req.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Требуется авторизация для отправки теста.' });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken || !adminCtx.auth) {
      res.status(401).json({ error: 'Не удалось проверить токен авторизации.' });
      return;
    }

    let uid: string;
    try {
      const decoded = await adminCtx.auth.verifyIdToken(idToken);
      uid = decoded.uid;
    } catch {
      res.status(401).json({ error: 'Сессия авторизации недействительна. Войдите снова.' });
      return;
    }

    if (!adminCtx.db) {
      res.status(503).json({
        error:
          adminCtx.initError ||
          'Серверная проверка тестов требует настройки переменной FIREBASE_SERVICE_ACCOUNT_JSON на сервере.',
      });
      return;
    }

    const testId = req.params.testId;
    if (!testId || !VALID_ID_RE.test(testId) || testId.length > 128) {
      res.status(400).json({ error: 'Некорректный идентификатор теста.' });
      return;
    }

    const body = req.body as {
      submissionKey?: unknown;
      answers?: unknown;
    };

    if (
      typeof body?.submissionKey !== 'string' ||
      body.submissionKey.length < 8 ||
      body.submissionKey.length > 128 ||
      !VALID_ID_RE.test(body.submissionKey)
    ) {
      res.status(400).json({ error: 'Некорректный ключ отправки теста.' });
      return;
    }

    if (!Array.isArray(body.answers) || body.answers.length === 0 || body.answers.length > 50) {
      res.status(400).json({ error: 'Передайте список ответов на вопросы теста.' });
      return;
    }

    const submissionKey = body.submissionKey;
    const attemptId = `${uid}_${testId}_${submissionKey}`.slice(0, 128);
    const db = adminCtx.db;

    try {
      // Idempotency check: return existing attempt if same submissionKey was already processed
      const existingAttemptSnap = await db.collection('testAttempts').doc(attemptId).get();
      if (existingAttemptSnap.exists) {
        res.status(200).json({
          attempt: existingAttemptSnap.data(),
          idempotent: true,
        });
        return;
      }

      const testSnap = await db.collection('tests').doc(testId).get();
      if (!testSnap.exists || testSnap.data()?.published !== true) {
        res.status(404).json({ error: 'Тест не найден или не опубликован.' });
        return;
      }
      const testData = testSnap.data() as {
        courseId: string;
        title: string;
        passingScorePercent: number;
      };

      const [questionsSnap, keysSnap] = await Promise.all([
        db.collection('questions').where('testId', '==', testId).get(),
        db.collection('testAnswerKeys').where('testId', '==', testId).get(),
      ]);

      if (questionsSnap.empty || keysSnap.empty) {
        res.status(500).json({ error: 'Для этого теста не настроены вопросы или эталонные ответы.' });
        return;
      }

      const questionMap = new Map<
        string,
        {
          id: string;
          order: number;
          prompt: string;
          points: number;
          options: { id: string; text: string }[];
        }
      >();

      for (const docSnap of questionsSnap.docs) {
        const q = docSnap.data() as {
          id?: string;
          order?: number;
          prompt: string;
          points?: number;
          options: { id: string; text: string }[];
        };
        questionMap.set(docSnap.id, {
          id: docSnap.id,
          order: q.order ?? 0,
          prompt: q.prompt,
          points: typeof q.points === 'number' && q.points > 0 ? q.points : 1,
          options: Array.isArray(q.options) ? q.options : [],
        });
      }

      const keyMap = new Map<
        string,
        {
          correctOptionId: string;
          explanation: string;
          sourceTitle?: string;
          sourceUrl?: string;
        }
      >();

      for (const docSnap of keysSnap.docs) {
        const k = docSnap.data() as {
          questionId?: string;
          correctOptionId: string;
          explanation: string;
          sourceTitle?: string;
          sourceUrl?: string;
        };
        keyMap.set(k.questionId || docSnap.id, {
          correctOptionId: k.correctOptionId,
          explanation: k.explanation,
          sourceTitle: k.sourceTitle,
          sourceUrl: k.sourceUrl,
        });
      }

      const seenQuestions = new Set<string>();
      const submittedMap = new Map<string, string>();

      for (const item of body.answers) {
        if (!item || typeof item !== 'object') {
          res.status(400).json({ error: 'Некорректный формат ответа.' });
          return;
        }
        const entry = item as { questionId?: unknown; selectedOptionId?: unknown };
        if (
          typeof entry.questionId !== 'string' ||
          typeof entry.selectedOptionId !== 'string'
        ) {
          res.status(400).json({ error: 'Каждый ответ должен содержать questionId и selectedOptionId.' });
          return;
        }

        const q = questionMap.get(entry.questionId);
        if (!q) {
          res.status(400).json({ error: 'Один из вопросов не относится к выбранному тесту.' });
          return;
        }
        if (seenQuestions.has(entry.questionId)) {
          res.status(400).json({ error: 'Обнаружены дублирующиеся ответы на один вопрос.' });
          return;
        }
        const optionValid = q.options.some((opt) => opt.id === entry.selectedOptionId);
        if (!optionValid) {
          res.status(400).json({ error: 'Выбран недопустимый вариант ответа.' });
          return;
        }

        seenQuestions.add(entry.questionId);
        submittedMap.set(entry.questionId, entry.selectedOptionId);
      }

      if (submittedMap.size !== questionMap.size) {
        res.status(400).json({ error: 'Необходимо ответить на все вопросы теста.' });
        return;
      }

      const sortedQuestions = Array.from(questionMap.values()).sort((a, b) => a.order - b.order);
      let score = 0;
      let maxScore = 0;

      const gradedAnswers = sortedQuestions.map((q) => {
        maxScore += q.points;
        const selectedOptionId = submittedMap.get(q.id) || '';
        const selectedOptionText =
          q.options.find((o) => o.id === selectedOptionId)?.text || '';
        const key = keyMap.get(q.id);
        const correctOptionId = key?.correctOptionId || '';
        const correctOptionText =
          q.options.find((o) => o.id === correctOptionId)?.text || '';
        const isCorrect = Boolean(correctOptionId && selectedOptionId === correctOptionId);
        if (isCorrect) {
          score += q.points;
        }
        return {
          questionId: q.id,
          prompt: q.prompt,
          selectedOptionId,
          selectedOptionText,
          correctOptionId,
          correctOptionText,
          isCorrect,
          explanation: key?.explanation || '',
          ...(key?.sourceTitle ? { sourceTitle: key.sourceTitle } : {}),
          ...(key?.sourceUrl ? { sourceUrl: key.sourceUrl } : {}),
        };
      });

      const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
      const passed = percentage >= (testData.passingScorePercent ?? 60);

      const attemptRecord = {
        id: attemptId,
        userId: uid,
        testId,
        courseId: testData.courseId,
        testTitle: testData.title,
        submissionKey,
        score,
        maxScore,
        percentage,
        passed,
        answers: gradedAnswers,
        submittedAt: new Date().toISOString(),
      };

      const savedAttempt = await db.runTransaction(async (tx) => {
        const ref = db.collection('testAttempts').doc(attemptId);
        const current = await tx.get(ref);
        if (current.exists) {
          return current.data();
        }
        tx.set(ref, attemptRecord);
        return attemptRecord;
      });

      res.status(200).json({ attempt: savedAttempt });
    } catch (error) {
      if (isPermissionError(error)) {
        console.error('Firebase Admin Firestore PERMISSION_DENIED on test grading.');
        res.status(503).json({
          error:
            'Серверный аккаунт Firebase не имеет прав доступа к Firestore. Проверьте роль Cloud Datastore User (roles/datastore.user) в Google Cloud IAM.',
        });
        return;
      }
      console.error(
        'Test submission processing error:',
        error instanceof Error ? error.message : 'Unknown error'
      );
      res.status(500).json({ error: 'Не удалось проверить и сохранить результаты теста.' });
    }
  });

  // Never serve React index.html for unmatched /api/* routes
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API-маршрут не найден.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`COSMOS ACADEMY server listening on port ${port} (mode: ${isProd ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
