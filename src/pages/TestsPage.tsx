import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPublishedTests } from '../services/catalogService';
import { getFriendlyDataError } from '../services/firebaseErrors';
import { getUserTestAttempts } from '../services/progressService';
import type { CourseCategory, TestAttempt, TestItem } from '../types/cosmos';

type CategoryFilter = 'all' | CourseCategory;

const CATEGORY_LABELS: Record<CourseCategory, string> = {
  astronomy: 'Астрономия',
  space_physics: 'Физика космоса',
  astrochemistry: 'Астрохимия',
};

export function TestsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [tests, setTests] = useState<TestItem[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const [testList, attemptList] = await Promise.all([
          getPublishedTests(),
          getUserTestAttempts(user.uid),
        ]);
        if (!active) return;
        setTests(testList);
        setAttempts(attemptList);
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

  const filteredTests = useMemo(
    () => (filter === 'all' ? tests : tests.filter((t) => t.category === filter)),
    [tests, filter]
  );

  const getBestAttempt = (testId: string): TestAttempt | undefined => {
    const matching = attempts.filter((a) => a.testId === testId);
    if (matching.length === 0) return undefined;
    return matching.reduce((best, cur) => (cur.percentage > best.percentage ? cur : best));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-800/80 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Интерактивные тесты
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Проверяйте знания по курсам. Ответы проверяются сервером, а результаты сохраняются в
          вашем профиле.
        </p>
      </div>

      <div
        className="flex flex-wrap items-center gap-1 p-1 bg-[#0D111A] border border-slate-800 rounded-xl w-fit"
        role="tablist"
        aria-label="Фильтр тестов по направлениям"
      >
        {(
          [
            { id: 'all', label: 'Все тесты' },
            { id: 'astronomy', label: 'Астрономия' },
            { id: 'space_physics', label: 'Физика космоса' },
            { id: 'astrochemistry', label: 'Астрохимия' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === tab.id ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <ClipboardCheck className="w-8 h-8 text-sky-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Тесты пока не добавлены в базу данных
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            Опубликованные тесты появятся здесь после загрузки учебных материалов в коллекцию{' '}
            <span className="font-mono">tests</span>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTests.map((test) => {
            const best = getBestAttempt(test.id);
            return (
              <div
                key={test.id}
                className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{CATEGORY_LABELS[test.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{test.recommendedGrades}</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-white">{test.title}</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{test.description}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
                  <div className="text-xs text-slate-400 tabular-nums space-y-0.5">
                    <div>
                      Вопросов: {test.questionCount} · Проходной балл: {test.passingScorePercent}%
                    </div>
                    {best && (
                      <div className="text-sky-400 font-medium">
                        Лучший результат: {best.percentage}% ({best.score}/{best.maxScore})
                      </div>
                    )}
                  </div>
                  <Link
                    to={`/tests/${test.id}`}
                    className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    {best ? 'Пройти снова' : 'Начать тест'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
