import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getQuestionsForTest, getTestById } from '../services/catalogService';
import { getFriendlyDataError } from '../services/firebaseErrors';
import type { Question, TestAttempt, TestItem } from '../types/cosmos';

export function TestRunnerPage() {
  const { testId } = useParams<{ testId: string }>();
  const { user } = useAuth();

  const [test, setTest] = useState<TestItem | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [submissionKey, setSubmissionKey] = useState<string>(() => crypto.randomUUID());
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TestAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!testId || !user) return;
      setLoading(true);
      setError(null);
      try {
        const [foundTest, foundQuestions] = await Promise.all([
          getTestById(testId),
          getQuestionsForTest(testId),
        ]);
        if (!active) return;
        setTest(foundTest);
        setQuestions(foundQuestions);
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
  }, [testId, user]);

  const handleSelect = (questionId: string, optionId: string) => {
    if (result) return;
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !test) return;

    const unanswered = questions.filter((q) => !selected[q.id]);
    if (unanswered.length > 0) {
      setError(`Ответьте на все вопросы перед отправкой (осталось: ${unanswered.length}).`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch(`/api/tests/${encodeURIComponent(test.id)}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          submissionKey,
          answers: questions.map((q) => ({
            questionId: q.id,
            selectedOptionId: selected[q.id],
          })),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Серверная проверка тестов будет подключена на этапе настройки Express-сервера.'
        );
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Не удалось проверить тест на сервере.');
      }

      setResult(data.attempt as TestAttempt);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось отправить тест. Попробуйте повторить позже.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResult(null);
    setSelected({});
    setError(null);
    setSubmissionKey(crypto.randomUUID());
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-72 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!test) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Тест не найден</h1>
        <Link to="/tests" className="text-sm text-sky-400 hover:text-sky-300">
          ← Вернуться ко всем тестам
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3 border-b border-slate-800/80 pb-6">
        <Link
          to="/tests"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Все тесты
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{test.title}</h1>
        <p className="text-sm text-slate-400">{test.description}</p>
        <div className="text-xs text-slate-400 tabular-nums">
          Вопросов: {questions.length} · Проходной порог: {test.passingScorePercent}%
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200 leading-relaxed"
        >
          {error}
        </div>
      )}

      {result ? (
        <div className="space-y-6">
          <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5">
              {result.passed ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              ) : (
                <XCircle className="w-6 h-6 text-amber-400" aria-hidden="true" />
              )}
              <h2 className="font-display text-xl font-bold text-white">
                {result.passed ? 'Тест успешно сдан' : 'Тест не сдан — попробуйте ещё раз'}
              </h2>
            </div>
            <div className="text-2xl font-mono font-bold tabular-nums text-sky-400">
              {result.percentage}% ({result.score} из {result.maxScore})
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                Пройти повторно
              </button>
              <Link
                to="/results"
                className="text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors"
              >
                История результатов →
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-white">Разбор ответов</h3>
            {result.answers.map((ans, idx) => (
              <div
                key={ans.questionId}
                className="bg-[#0D111A] border border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="font-medium text-white text-sm">
                    {idx + 1}. {ans.prompt}
                  </div>
                  <span
                    className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                      ans.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {ans.isCorrect ? 'Верно' : 'Ошибка'}
                  </span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <div>Ваш ответ: {ans.selectedOptionText}</div>
                  {!ans.isCorrect && (
                    <div className="text-emerald-300">
                      Правильный ответ: {ans.correctOptionText}
                    </div>
                  )}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed pt-1">{ans.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 text-sm text-slate-400">
          Вопросы для этого теста ещё не загружены в коллекцию{' '}
          <span className="font-mono">questions</span>.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {questions.map((q, idx) => (
            <fieldset
              key={q.id}
              className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <legend className="font-medium text-white text-base leading-snug">
                {idx + 1}. {q.prompt}
              </legend>
              <div className="space-y-2.5 pt-2">
                {q.options.map((opt) => {
                  const isChecked = selected[q.id] === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-sky-500/10 border-sky-400 text-white'
                          : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question_${q.id}`}
                        value={opt.id}
                        checked={isChecked}
                        onChange={() => handleSelect(q.id, opt.id)}
                        className="mt-1 accent-sky-400"
                      />
                      <span className="text-sm leading-relaxed">{opt.text}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-xs text-slate-400 tabular-nums">
              Выбрано ответов: {Object.keys(selected).length} из {questions.length}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Проверка на сервере...' : 'Отправить ответы'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
