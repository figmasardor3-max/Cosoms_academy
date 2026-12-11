import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Course, Lesson, Question, TestItem } from '../types/cosmos';

export async function getPublishedCourses(): Promise<Course[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Course);
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const path = `courses/${courseId}`;
  try {
    const snap = await getDoc(doc(db, 'courses', courseId));
    if (!snap.exists()) return null;
    return { ...snap.data(), id: snap.id } as Course;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getLessonsForCourse(courseId: string): Promise<Lesson[]> {
  const path = 'lessons';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      where('courseId', '==', courseId),
      limit(50)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Lesson);
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  const path = `lessons/${lessonId}`;
  try {
    const snap = await getDoc(doc(db, 'lessons', lessonId));
    if (!snap.exists()) return null;
    return { ...snap.data(), id: snap.id } as Lesson;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPublishedTests(): Promise<TestItem[]> {
  const path = 'tests';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as TestItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getTestById(testId: string): Promise<TestItem | null> {
  const path = `tests/${testId}`;
  try {
    const snap = await getDoc(doc(db, 'tests', testId));
    if (!snap.exists()) return null;
    return { ...snap.data(), id: snap.id } as TestItem;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getQuestionsForTest(testId: string): Promise<Question[]> {
  const path = 'questions';
  try {
    const q = query(collection(db, path), where('testId', '==', testId), limit(50));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Question);
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
