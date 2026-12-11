import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { publishCurriculumToFirestore } from '../services/adminSeedService';
import { getFriendlyDataError } from '../services/firebaseErrors';
import { getUserLessonProgress, getUserTestAttempts } from '../services/progressService';
import { updateUserProfile } from '../services/userService';

function formatCreatedDate(value: Timestamp | string | undefined): string {
  if (!value) return '—';
  const date = value instanceof Timestamp ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function ProfilePage() {
  const { user, profile, profileLoading, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [grade, setGrade] = useState<number>(8);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [completedLessons, setCompletedLessons] = useState<number>(0);
  const [attemptsCount, setAttemptsCount] = useState<number>(0);
  const [passedCount, setPassedCount] = useState<number>(0);
  const [statsLoading, setStatsLoading] = useState(true);

  const [isAdmin, setIsAdmin] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setGrade(profile.grade);
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function checkAdmin() {
      if (!user) {
        if (active) setIsAdmin(false);
        return;
      }
      if (user.email === 'figmasardor3@gmail.com' && user.emailVerified) {
        if (active) setIsAdmin(true);
        return;
      }
      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (active) setIsAdmin(adminDoc.exists());
      } catch {
        if (active) setIsAdmin(false);
      }
    }
    checkAdmin();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadStats() {
      if (!user) return;
      setStatsLoading(true);
      try {
        const [progress, attempts] = await Promise.all([
          getUserLessonProgress(user.uid),
          getUserTestAttempts(user.uid),
        ]);
        if (!active) return;
        setCompletedLessons(progress.filter((p) => p.completed).length);
        setAttemptsCount(attempts.length);
        setPassedCount(attempts.filter((a) => a.passed).length);
      } catch {
        // Keep counts at 0 cleanly if stats fail to load
      } finally {
        if (active) setStatsLoading(false);
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaveMessage(null);
    setSaveError(null);

    if (!displayName.trim()) {
      setSaveError('Имя не может быть пустым.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(user.uid, { displayName, grade });
      await updateAuthProfile(user, { displayName: displayName.trim() });
      await refreshProfile();
      setSaveMessage('Профиль успешно обновлён.');
    } catch (err) {
      setSaveError(getFriendlyDataError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSeedCurriculum = async () => {
    setSeedMessage(null);
    setSeedError(null);
    setSeeding(true);
    try {
      const result = await publishCurriculumToFirestore();
      setSeedMessage(
        `Учебные материалы опубликованы в Cloud Firestore: ${result.courses} курса, ${result.lessons} уроков, ${result.tests} теста и ${result.questions} вопросов.`
      );
    } catch (err) {
      console.error('[ProfilePage] Ошибка публикации каталога:', err);
      setSeedError(getFriendlyDataError(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  if (profileLoading && !profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-8 text-sm text-slate-400">
          Загрузка профиля...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Профиль ученика
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
            <span>{profile?.email || user?.email}</span>
            <span aria-hidden="true">·</span>
            <span>{isAdmin ? 'Администратор и ученик' : 'Ученик'}</span>
            <span aria-hidden="true">·</span>
            <span>Регистрация: {formatCreatedDate(profile?.createdAt)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
        >
          Выйти из аккаунта
        </button>
      </div>

      {/* Real progress summary from Firestore */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0D111A] border border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-400">Завершено уроков</div>
          <div className="text-2xl font-mono font-bold tabular-nums text-white">
            {statsLoading ? '—' : completedLessons}
          </div>
        </div>
        <div className="bg-[#0D111A] border border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-400">Попыток тестов</div>
          <div className="text-2xl font-mono font-bold tabular-nums text-white">
            {statsLoading ? '—' : attemptsCount}
          </div>
        </div>
        <div className="bg-[#0D111A] border border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-400">Успешно сдано тестов</div>
          <div className="text-2xl font-mono font-bold tabular-nums text-sky-400">
            {statsLoading ? '—' : passedCount}
          </div>
        </div>
      </div>

      {/* Verified Admin Curriculum Initialization */}
      {isAdmin && (
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-white">
              Управление каталогом в Firestore (права администратора)
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Опубликуйте базовые курсы по Астрономии, Физике космоса и Астрохимии (3 курса, 12
              уроков, 3 теста, 15 вопросов и закрытые ключи ответов). В дальнейшем любые материалы
              можно редактировать в Firebase Console.
            </p>
          </div>

          {seedError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200"
            >
              {seedError}
            </div>
          )}

          {seedMessage && (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-800/80 text-sm text-emerald-200"
            >
              {seedMessage}
            </div>
          )}

          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedCurriculum}
            className="px-5 py-2.5 rounded-lg bg-violet-500 hover:bg-violet-400 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {seeding ? 'Публикация в Firestore...' : 'Загрузить 3 курса, уроки и тесты в Firestore'}
          </button>
        </div>
      )}

      {/* Edit Profile Form */}
      <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-white">Личные данные</h2>
          <p className="text-sm text-slate-400">
            Измените отображаемое имя и класс обучения. Роль и email защищены правилами доступа.
          </p>
        </div>

        {saveError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200"
          >
            {saveError}
          </div>
        )}

        {saveMessage && (
          <div
            role="status"
            className="p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-800/80 text-sm text-emerald-200"
          >
            {saveMessage}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 max-w-lg">
          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="block text-sm font-medium text-slate-200">
              Имя
            </label>
            <input
              id="prof-name"
              type="text"
              required
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-grade" className="block text-sm font-medium text-slate-200">
              Класс
            </label>
            <select
              id="prof-grade"
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            >
              {[6, 7, 8, 9, 10, 11].map((g) => (
                <option key={g} value={g}>
                  {g} класс
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-email" className="block text-sm font-medium text-slate-400">
              Электронная почта (только чтение)
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={profile?.email || user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E]/60 border border-slate-800 text-slate-400 text-sm cursor-not-allowed"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              {saving ? 'Сохранение...' : 'Сохранить изменения'}
            </button>

            <Link
              to="/results"
              className="text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors"
            >
              Перейти к результатам тестов →
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
