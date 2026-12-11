import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { UserProfile } from '../types/cosmos';

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserProfile(
  user: User,
  displayName: string,
  grade: number
): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const safeName = displayName.trim().slice(0, 100) || 'Ученик';
  const safeGrade = Number.isInteger(grade) && grade >= 6 && grade <= 11 ? grade : 8;
  const email = user.email ?? '';

  try {
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email,
      displayName: safeName,
      grade: safeGrade,
      role: 'student',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const created = await getUserProfile(user.uid);
    if (created) return created;
    return {
      uid: user.uid,
      email,
      displayName: safeName,
      grade: safeGrade,
      role: 'student',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const existing = await getUserProfile(user.uid);
  if (existing) {
    return existing;
  }
  return createUserProfile(user, user.displayName || 'Ученик', 8);
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; grade: number }
): Promise<void> {
  const path = `users/${uid}`;
  const safeName = updates.displayName.trim().slice(0, 100);
  if (!safeName) {
    throw new Error('Укажите имя пользователя.');
  }
  const safeGrade = Number(updates.grade);
  if (!Number.isInteger(safeGrade) || safeGrade < 6 || safeGrade > 11) {
    throw new Error('Выберите класс от 6 до 11.');
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: safeName,
      grade: safeGrade,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
