import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  SEED_ANSWER_KEYS,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_QUESTIONS,
  SEED_TESTS,
} from '../data/curriculumSeed';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';

interface BatchItem {
  collectionName: string;
  docId: string;
  data: Record<string, unknown>;
}

const MAX_BATCH_SIZE = 10;

function assertNoNestedArrays(value: unknown, docPath: string, insideArray = false): void {
  if (Array.isArray(value)) {
    if (insideArray) {
      throw new Error(`Обнаружен вложенный массив в документе ${docPath}`);
    }
    for (const item of value) {
      assertNoNestedArrays(item, docPath, true);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const val of Object.values(value)) {
      assertNoNestedArrays(val, docPath, false);
    }
  }
}

async function commitInChunks(items: BatchItem[], stageLabel: string): Promise<void> {
  for (const item of items) {
    assertNoNestedArrays(item.data, `${item.collectionName}/${item.docId}`);
  }

  for (let i = 0; i < items.length; i += MAX_BATCH_SIZE) {
    const chunk = items.slice(i, i + MAX_BATCH_SIZE);
    const batch = writeBatch(db);
    for (const item of chunk) {
      batch.set(doc(db, item.collectionName, item.docId), item.data);
    }

    const chunkTarget = `${stageLabel} (${chunk.map((c) => `${c.collectionName}/${c.docId}`).join(', ')})`;
    try {
      await batch.commit();
      console.info(`[COSMOS Seed] Записана группа: ${chunkTarget}`);
    } catch (error) {
      console.error(`[COSMOS Seed] Ошибка при записи ${chunkTarget}:`, error);
      handleFirestoreError(error, OperationType.WRITE, chunkTarget);
    }
  }
}

export async function publishCurriculumToFirestore(): Promise<{
  courses: number;
  lessons: number;
  tests: number;
  questions: number;
  answerKeys: number;
}> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Для публикации материалов необходимо войти в аккаунт.');
  }

  console.info('[COSMOS Seed] Старт публикации учебных материалов', {
    uid: currentUser.uid,
    email: currentUser.email,
    emailVerified: currentUser.emailVerified,
  });

  // Preserve original createdAt for already existing courses so re-clicks are idempotent
  const courseItems: BatchItem[] = [];
  for (const course of SEED_COURSES) {
    let existingCreatedAt: unknown = null;
    try {
      const snap = await getDoc(doc(db, 'courses', course.id));
      if (snap.exists()) {
        existingCreatedAt = snap.data()?.createdAt ?? null;
      }
    } catch (error) {
      console.error(`[COSMOS Seed] Не удалось проверить courses/${course.id}:`, error);
      handleFirestoreError(error, OperationType.GET, `courses/${course.id}`);
    }

    courseItems.push({
      collectionName: 'courses',
      docId: course.id,
      data: {
        ...course,
        createdAt: existingCreatedAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });
  }

  const lessonItems: BatchItem[] = SEED_LESSONS.map((lesson) => ({
    collectionName: 'lessons',
    docId: lesson.id,
    data: {
      ...lesson,
      updatedAt: serverTimestamp(),
    },
  }));

  const testItems: BatchItem[] = SEED_TESTS.map((test) => ({
    collectionName: 'tests',
    docId: test.id,
    data: { ...test },
  }));

  const questionItems: BatchItem[] = SEED_QUESTIONS.map((question) => ({
    collectionName: 'questions',
    docId: question.id,
    data: { ...question },
  }));

  const answerKeyItems: BatchItem[] = SEED_ANSWER_KEYS.map((key) => ({
    collectionName: 'testAnswerKeys',
    docId: key.questionId,
    data: { ...key },
  }));

  await commitInChunks(courseItems, 'courses');
  await commitInChunks(lessonItems, 'lessons');
  await commitInChunks(testItems, 'tests');
  await commitInChunks(questionItems, 'questions');
  await commitInChunks(answerKeyItems, 'testAnswerKeys');

  console.info('[COSMOS Seed] Публикация успешно завершена.');

  return {
    courses: SEED_COURSES.length,
    lessons: SEED_LESSONS.length,
    tests: SEED_TESTS.length,
    questions: SEED_QUESTIONS.length,
    answerKeys: SEED_ANSWER_KEYS.length,
  };
}
