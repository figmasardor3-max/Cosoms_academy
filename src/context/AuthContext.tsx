import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { testConnection } from '../lib/firebase';
import { logoutStudent, subscribeToAuth } from '../services/authService';
import { ensureUserProfile, getUserProfile } from '../services/userService';
import type { UserProfile } from '../types/cosmos';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  dbConnected: boolean | null;
  refreshProfile: () => Promise<void>;
  setProfileDirect: (profile: UserProfile) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setDbConnected(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const loadProfileForUser = useCallback(async (currentUser: User) => {
    setProfileLoading(true);
    try {
      const existing = await getUserProfile(currentUser.uid);
      if (existing) {
        setProfile(existing);
      } else {
        const created = await ensureUserProfile(currentUser);
        setProfile(created);
      }
    } catch (err) {
      console.error('Ошибка загрузки профиля:', err);
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        await loadProfileForUser(firebaseUser);
      } else {
        setProfile(null);
        setProfileLoading(false);
      }
    });
    return () => unsubscribe();
  }, [loadProfileForUser]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadProfileForUser(user);
  }, [user, loadProfileForUser]);

  const logout = useCallback(async () => {
    await logoutStudent();
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        profileLoading,
        dbConnected,
        refreshProfile,
        setProfileDirect: setProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return ctx;
}
