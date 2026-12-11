import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ChevronUp, ClipboardList, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFriendlyDataError } from '../services/firebaseErrors';
import { getUserTestAttempts } from '../services/progressService';
import type { TestAttempt } from '../types/cosmos';

export function ResultsPage() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const list = await getUserTestAttempts(user.uid);
        if (active) setAttempts(list);
      } catch (err) {
        if (active) setError(getFriendlyDataError(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-800/80 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          История результатов
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Все попытки прохождения тестов, проверенные и сохранённые сервером.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : attempts.length === 0 ? (
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-10 text-center space-y-4">
          <ClipboardList className="w-8 h-8 text-sky-400 mx-auto" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-semibold text-white">
              У вас пока нет завершённых тестов
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Выберите курс и пройдите тестирование, чтобы увидеть статистику и разбор ответов.
            </p>
          </div>
          <Link
            to="/tests"
            className="inline-block px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            Перейти к тестам
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {attempts.map((attempt) => {
            const isExpanded = expandedId === attempt.id;
            const dateLabel = new Date(attempt.submittedAt).toLocaleString('ru-RU', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={attempt.id}
                className="bg-[#0D111A] border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      {attempt.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                      )}
                      <h2 className="font-display font-semibold text-white">
                        {attempt.testTitle}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                      <span>{attempt.passed ? 'Сдан' : 'Не сдан'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dateLabel}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right tabular-nums">
                      <div className="font-mono text-lg font-bold text-white">
                        {attempt.percentage}%
                      </div>
                      <div className="text-xs text-slate-400">
                        {attempt.score} / {attempt.maxScore} баллов
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : attempt.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 cursor-pointer"
                    >
                      <span>Разбор</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && attempt.answers && (
                  <div className="border-t border-slate-800 bg-[#07090E]/60 p-5 sm:p-6 space-y-3">
                    {attempt.answers.map((ans, idx) => (
                      <div
                        key={ans.questionId}
                        className="p-4 rounded-xl bg-[#0D111A] border border-slate-800/80 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2 text-sm">
                          <span className="font-medium text-white">
                            {idx + 1}. {ans.prompt}
                          </span>
                          <span
                            className={`text-xs font-medium shrink-0 ${
                              ans.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {ans.isCorrect ? 'Верно' : 'Ошибка'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400">
                          Ответ: {ans.selectedOptionText}
                          {!ans.isCorrect && ` · Верно: ${ans.correctOptionText}`}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{ans.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
