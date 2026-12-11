import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginStudent, loginWithGoogle } from '../services/authService';

export function LoginPage() {
  const { user, authReady, setProfileDirect } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/profile';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authReady && user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Введите адрес электронной почты и пароль.');
      return;
    }

    setSubmitting(true);
    try {
      const { profile } = await loginStudent(email, password);
      setProfileDirect(profile);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти в аккаунт.');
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
      navigate(from, { replace: true });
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
          <h1 className="font-display text-2xl font-bold text-white">Вход в COSMOS ACADEMY</h1>
          <p className="text-sm text-slate-400">
            Войдите, чтобы открывать уроки, проходить тесты и сохранять свой прогресс.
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
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-200">
              Электронная почта
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-200">
                Пароль
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
              >
                Забыли пароль?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090E] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Выполняется вход...' : 'Войти'}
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
          Войти через Google
        </button>

        <div className="pt-4 border-t border-slate-800 text-sm text-slate-400 text-center">
          Ещё нет аккаунта?{' '}
          <Link to="/register" className="text-sky-400 hover:text-sky-300 font-medium">
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  );
}
