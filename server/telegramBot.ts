import { Bot, InlineKeyboard, Keyboard } from 'grammy';

export interface TelegramBotConfig {
  token: string;
  baseUrl: string;
}

const VALID_TRACKS = {
  astronomy: {
    title: 'Астрономия',
    path: '/courses?category=astronomy',
    summary:
      'Солнечная система, планеты, звёзды, галактики, чёрные дыры, экзопланеты и основы космологии.',
  },
  space_physics: {
    title: 'Физика космоса',
    path: '/courses?category=space_physics',
    summary:
      'Гравитация, орбитальная механика, свет и излучение, физика звёзд и космическая среда.',
  },
  astrochemistry: {
    title: 'Астрохимия',
    path: '/courses?category=astrochemistry',
    summary:
      'Химические элементы Вселенной, межзвёздные и молекулярные облака, химия планет, органика и спектроскопия.',
  },
} as const;

type TrackKey = keyof typeof VALID_TRACKS;

function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return 'http://localhost:3000';
  return trimmed;
}

function isHttpsPublicUrl(url: string): boolean {
  return url.startsWith('https://');
}

function buildMainReplyKeyboard(): Keyboard {
  return new Keyboard()
    .text('Открыть сайт')
    .text('Посмотреть курсы')
    .row()
    .text('Астрономия')
    .text('Физика космоса')
    .text('Астрохимия')
    .row()
    .text('Помощь')
    .resized()
    .persistent();
}

function buildCoursesInlineKeyboard(baseUrl: string): InlineKeyboard {
  const kb = new InlineKeyboard();
  if (isHttpsPublicUrl(baseUrl)) {
    kb.url('Астрономия', `${baseUrl}${VALID_TRACKS.astronomy.path}`)
      .url('Физика космоса', `${baseUrl}${VALID_TRACKS.space_physics.path}`)
      .row()
      .url('Астрохимия', `${baseUrl}${VALID_TRACKS.astrochemistry.path}`)
      .url('Все курсы', `${baseUrl}/courses`)
      .row()
      .url('Открыть сайт', `${baseUrl}/`);
  } else {
    kb.text('Астрономия', 'track:astronomy')
      .text('Физика космоса', 'track:space_physics')
      .row()
      .text('Астрохимия', 'track:astrochemistry')
      .text('Помощь', 'action:help');
  }
  return kb;
}

function buildWebsiteInlineKeyboard(baseUrl: string): InlineKeyboard | undefined {
  if (!isHttpsPublicUrl(baseUrl)) {
    return new InlineKeyboard()
      .text('Посмотреть курсы', 'action:courses')
      .text('Помощь', 'action:help');
  }
  return new InlineKeyboard()
    .url('Открыть сайт', `${baseUrl}/`)
    .url('Посмотреть курсы', `${baseUrl}/courses`);
}

export function createTelegramBot(config: TelegramBotConfig): Bot {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const bot = new Bot(config.token);

  const sendWelcome = async (reply: (text: string, opts?: Record<string, unknown>) => Promise<unknown>) => {
    const text = [
      'Добро пожаловать в COSMOS ACADEMY!',
      '',
      'Образовательная платформа о космосе для учеников 6–11 классов: астрономия, физика космоса и астрохимия на основе научных данных NASA, ESA и PubChem.',
      '',
      `Сайт платформы: ${baseUrl}/`,
      'Выберите раздел в меню ниже или используйте команды /courses, /website и /help.',
    ].join('\n');

    await reply(text, {
      reply_markup: buildMainReplyKeyboard(),
    });
  };

  const sendHelp = async (reply: (text: string, opts?: Record<string, unknown>) => Promise<unknown>) => {
    const text = [
      'Помощь по боту COSMOS ACADEMY',
      '',
      'Доступные команды:',
      '/start — приветствие и главное меню',
      '/courses — направления обучения и ссылки на курсы',
      '/website — ссылка на главную страницу платформы',
      '/help — список команд и подсказки',
      '',
      'Кнопки меню позволяют быстро перейти к курсам по астрономии, физике космоса и астрохимии.',
    ].join('\n');

    await reply(text, {
      reply_markup: buildMainReplyKeyboard(),
    });
  };

  const sendCourses = async (reply: (text: string, opts?: Record<string, unknown>) => Promise<unknown>) => {
    const text = [
      'Образовательные направления COSMOS ACADEMY:',
      '',
      `1. Астрономия — ${baseUrl}${VALID_TRACKS.astronomy.path}`,
      `2. Физика космоса — ${baseUrl}${VALID_TRACKS.space_physics.path}`,
      `3. Астрохимия — ${baseUrl}${VALID_TRACKS.astrochemistry.path}`,
      '',
      `Полный каталог курсов: ${baseUrl}/courses`,
    ].join('\n');

    await reply(text, {
      reply_markup: buildCoursesInlineKeyboard(baseUrl),
    });
  };

  const sendWebsite = async (reply: (text: string, opts?: Record<string, unknown>) => Promise<unknown>) => {
    const text = [
      'Официальный сайт COSMOS ACADEMY:',
      `${baseUrl}/`,
      '',
      `Каталог курсов: ${baseUrl}/courses`,
      `Личный профиль: ${baseUrl}/profile`,
    ].join('\n');

    await reply(text, {
      reply_markup: buildWebsiteInlineKeyboard(baseUrl),
    });
  };

  const sendTrack = async (
    trackKey: TrackKey,
    reply: (text: string, opts?: Record<string, unknown>) => Promise<unknown>
  ) => {
    const track = VALID_TRACKS[trackKey];
    if (!track) {
      await reply('Курсы по этому направлению пока не найдены. Откройте полный каталог: ' + `${baseUrl}/courses`);
      return;
    }

    const url = `${baseUrl}${track.path}`;
    const text = [
      `Направление: ${track.title}`,
      '',
      track.summary,
      '',
      `Перейти к курсам: ${url}`,
    ].join('\n');

    const markup = isHttpsPublicUrl(baseUrl)
      ? new InlineKeyboard().url(`Открыть: ${track.title}`, url).url('Все курсы', `${baseUrl}/courses`)
      : new InlineKeyboard().text('Все направления', 'action:courses');

    await reply(text, { reply_markup: markup });
  };

  bot.command('start', async (ctx) => {
    await sendWelcome((t, o) => ctx.reply(t, o));
  });

  bot.command('help', async (ctx) => {
    await sendHelp((t, o) => ctx.reply(t, o));
  });

  bot.command('courses', async (ctx) => {
    await sendCourses((t, o) => ctx.reply(t, o));
  });

  bot.command('website', async (ctx) => {
    await sendWebsite((t, o) => ctx.reply(t, o));
  });

  bot.callbackQuery('track:astronomy', async (ctx) => {
    await ctx.answerCallbackQuery();
    await sendTrack('astronomy', (t, o) => ctx.reply(t, o));
  });

  bot.callbackQuery('track:space_physics', async (ctx) => {
    await ctx.answerCallbackQuery();
    await sendTrack('space_physics', (t, o) => ctx.reply(t, o));
  });

  bot.callbackQuery('track:astrochemistry', async (ctx) => {
    await ctx.answerCallbackQuery();
    await sendTrack('astrochemistry', (t, o) => ctx.reply(t, o));
  });

  bot.callbackQuery('action:courses', async (ctx) => {
    await ctx.answerCallbackQuery();
    await sendCourses((t, o) => ctx.reply(t, o));
  });

  bot.callbackQuery('action:help', async (ctx) => {
    await ctx.answerCallbackQuery();
    await sendHelp((t, o) => ctx.reply(t, o));
  });

  bot.hears('Открыть сайт', async (ctx) => {
    await sendWebsite((t, o) => ctx.reply(t, o));
  });

  bot.hears('Посмотреть курсы', async (ctx) => {
    await sendCourses((t, o) => ctx.reply(t, o));
  });

  bot.hears('Астрономия', async (ctx) => {
    await sendTrack('astronomy', (t, o) => ctx.reply(t, o));
  });

  bot.hears('Физика космоса', async (ctx) => {
    await sendTrack('space_physics', (t, o) => ctx.reply(t, o));
  });

  bot.hears('Астрохимия', async (ctx) => {
    await sendTrack('astrochemistry', (t, o) => ctx.reply(t, o));
  });

  bot.hears('Помощь', async (ctx) => {
    await sendHelp((t, o) => ctx.reply(t, o));
  });

  bot.on('message:text', async (ctx) => {
    await ctx.reply(
      'Используйте кнопки меню или команды /start, /courses, /website и /help.',
      { reply_markup: buildMainReplyKeyboard() }
    );
  });

  bot.catch((err) => {
    console.error('Telegram bot handler error:', err.error instanceof Error ? err.error.message : 'Unknown error');
  });

  return bot;
}

/**
 * Registers the Telegram webhook URL using the official Telegram Bot API.
 * Must only be invoked once the application is deployed on a public HTTPS URL (e.g., Railway).
 */
export async function registerTelegramWebhook(options: {
  token: string;
  baseUrl: string;
  secretToken: string;
}): Promise<{ ok: boolean; description?: string }> {
  const cleanBaseUrl = normalizeBaseUrl(options.baseUrl);
  if (!isHttpsPublicUrl(cleanBaseUrl)) {
    throw new Error('Webhook требует публичный HTTPS-адрес (APP_BASE_URL).');
  }
  if (!options.secretToken || options.secretToken.length < 16) {
    throw new Error('TELEGRAM_WEBHOOK_SECRET должен содержать не менее 16 символов.');
  }

  const webhookUrl = `${cleanBaseUrl}/api/telegram/webhook`;
  const response = await fetch(`https://api.telegram.org/bot${options.token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: webhookUrl,
      secret_token: options.secretToken,
      allowed_updates: ['message', 'callback_query'],
    }),
  });

  const data = (await response.json()) as { ok?: boolean; description?: string };
  return {
    ok: Boolean(data.ok),
    description: data.description,
  };
}

export async function getTelegramWebhookInfo(token: string): Promise<{
  ok: boolean;
  url?: string;
  pendingUpdateCount?: number;
  lastErrorMessage?: string;
}> {
  const response = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
  const data = (await response.json()) as {
    ok?: boolean;
    result?: {
      url?: string;
      pending_update_count?: number;
      last_error_message?: string;
    };
  };
  return {
    ok: Boolean(data.ok),
    url: data.result?.url,
    pendingUpdateCount: data.result?.pending_update_count,
    lastErrorMessage: data.result?.last_error_message,
  };
}
