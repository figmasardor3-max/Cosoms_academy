import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { LessonProgress, TestAttempt } from '../types/cosmos';

export async function getUserLessonProgress(userId: string): Promise<LessonProgress[]> {
  const path = 'lessonProgress';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LessonProgress);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setLessonCompleted(
  userId: string,
  courseId: string,
  lessonId: string,
  completed: boolean
): Promise<void> {
  const progressId = `${userId}_${lessonId}`;
  const path = `lessonProgress/${progressId}`;
  const docRef = doc(db, 'lessonProgress', progressId);

  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await updateDoc(docRef, {
        completed,
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        userId,
        courseId,
        lessonId,
        completed,
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserTestAttempts(userId: string): Promise<TestAttempt[]> {
  const path = 'testAttempts';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const attempts = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as TestAttempt);
    return attempts.sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
