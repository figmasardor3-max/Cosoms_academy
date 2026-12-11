import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginWithGoogle, registerStudent } from '../services/authService';

export function RegisterPage() {
  const { user, authReady, setProfileDirect } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [grade, setGrade] = useState<number>(8);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authReady && user) {
    return <Navigate to="/profile" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError('Укажите ваше имя.');
      return;
    }
    if (!email.trim()) {
      setError('Укажите адрес электронной почты.');
      return;
    }
    if (password.length < 6) {
      setError('Пароль должен содержать не менее 6 символов.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }

    setSubmitting(true);
    try {
      const { profile } = await registerStudent({
        displayName,
        email,
        grade,
        password,
      });
      setProfileDirect(profile);
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось завершить регистрацию.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const { profile } = await loginWithGoogle();
      setProfileDirect(profile);
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти через Google.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-14">
      <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-white">Регистрация ученика</h1>
          <p className="text-sm text-slate-400">
            Создайте аккаунт, чтобы изучать курсы для 6–11 классов и сохранять результаты тестов.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200 leading-relaxed"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-sm font-medium text-slate-200">
              Имя и фамилия
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Например, Анна Соколова"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-grade" className="block text-sm font-medium text-slate-200">
              Класс обучения
            </label>
            <select
              id="reg-grade"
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
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-200">
              Электронная почта
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-200">
              Пароль
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Не менее 6 символов"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-200">
              Повторите пароль
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Введите пароль ещё раз"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Создание аккаунта...' : 'Создать аккаунт'}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-800" />
          <span className="shrink-0 mx-3 text-xs text-slate-500">или</span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 px-4 rounded-lg border border-slate-700 hover:border-slate-500 disabled:opacity-60 text-slate-100 font-medium text-sm transition-colors cursor-pointer"
        >
          Продолжить через Google
        </button>

        <div className="pt-4 border-t border-slate-800 text-sm text-slate-400 text-center">
          Уже есть аккаунт?{' '}
          <Link to="/login" className="text-sky-400 hover:text-sky-300 font-medium">
            Войти
          </Link>
        </div>
      </div>
    </div>
  );
}
