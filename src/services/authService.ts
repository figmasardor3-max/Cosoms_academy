import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import type { UserProfile } from '../types/cosmos';
import { getFriendlyAuthError } from './firebaseErrors';
import { createUserProfile, ensureUserProfile } from './userService';

export interface RegisterPayload {
  email: string;
  password: string;
  displayName: string;
  grade: number;
}

const googleProvider = new GoogleAuthProvider();

export async function registerStudent(payload: RegisterPayload): Promise<{
  user: User;
  profile: UserProfile;
}> {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      payload.email.trim(),
      payload.password
    );
    const trimmedName = payload.displayName.trim().slice(0, 100);
    await updateProfile(credential.user, { displayName: trimmedName });
    const profile = await createUserProfile(credential.user, trimmedName, payload.grade);
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function loginStudent(email: string, password: string): Promise<{
  user: User;
  profile: UserProfile;
}> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await ensureUserProfile(credential.user);
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function loginWithGoogle(): Promise<{
  user: User;
  profile: UserProfile;
}> {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    const profile = await ensureUserProfile(credential.user);
    return { user: credential.user, profile };
  } catch (error) {
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function logoutStudent(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    throw new Error(getFriendlyAuthError(error));
  }
}

export function subscribeToAuth(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}
