import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, ClipboardCheck, Lock } from 'lucide-react';
import { SpaceImage } from '../components/SpaceImage';
import { useAuth } from '../context/AuthContext';
import {
  getCourseById,
  getLessonsForCourse,
  getPublishedTests,
} from '../services/catalogService';
import { getFriendlyDataError } from '../services/firebaseErrors';
import { getUserLessonProgress } from '../services/progressService';
import type { Course, Lesson, LessonProgress, TestItem } from '../types/cosmos';

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, authReady } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courseTests, setCourseTests] = useState<TestItem[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!courseId) return;
      setLoading(true);
      setError(null);
      try {
        const foundCourse = await getCourseById(courseId);
        if (!active) return;
        setCourse(foundCourse);

        if (foundCourse && authReady && user) {
          const [lessonList, testList, userProg] = await Promise.all([
            getLessonsForCourse(courseId),
            getPublishedTests(),
            getUserLessonProgress(user.uid),
          ]);
          if (!active) return;
          setLessons(lessonList);
          setCourseTests(testList.filter((t) => t.courseId === courseId));
          setProgress(userProg.filter((p) => p.courseId === courseId));
        } else {
          setLessons([]);
          setCourseTests([]);
          setProgress([]);
        }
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
  }, [courseId, authReady, user]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-64 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200">
          {error}
        </div>
        <Link to="/courses" className="text-sm text-sky-400 hover:text-sky-300">
          ← Вернуться к каталогу курсов
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Курс не найден</h1>
        <p className="text-sm text-slate-400">
          Возможно, курс ещё не опубликован или указана неверная ссылка.
        </p>
        <Link to="/courses" className="inline-block text-sm text-sky-400 hover:text-sky-300">
          ← Вернуться к каталогу курсов
        </Link>
      </div>
    );
  }

  const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.lessonId));
  const totalCount = lessons.length || course.lessonCount;
  const completionPercent =
    user && totalCount > 0 ? Math.min(100, Math.round((completedIds.size / totalCount) * 100)) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Все курсы
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-800 bg-[#0D111A] min-h-[220px]">
          <SpaceImage
            src={course.coverImage}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between space-y-6 bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{course.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{course.recommendedGrades}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Уроков: {course.lessonCount}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">~{course.estimatedMinutes} мин</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance">
              {course.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {course.description}
            </p>
          </div>

          {user && (
            <div className="space-y-2 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                <span>Завершение курса</span>
                <span>
                  {completedIds.size} из {totalCount} ({completionPercent}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-400 transition-all"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lessons List */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Программа курса</h2>

        {!user ? (
          <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-medium text-white">
                  Уроки и тесты доступны после входа в аккаунт
                </div>
                <p className="text-sm text-slate-400">
                  Войдите или зарегистрируйтесь, чтобы изучать материалы и сохранять прогресс.
                </p>
              </div>
            </div>
            <Link
              to="/login"
              state={{ from: `/courses/${course.id}` }}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              Войти
            </Link>
          </div>
        ) : lessons.length === 0 ? (
          <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 text-sm text-slate-400">
            Уроки для этого курса ещё не добавлены в Firestore.
          </div>
        ) : (
          <div className="divide-y divide-slate-800 bg-[#0D111A] border border-slate-800 rounded-2xl overflow-hidden">
            {lessons.map((lesson, idx) => {
              const done = completedIds.has(lesson.id);
              return (
                <Link
                  key={lesson.id}
                  to={`/lessons/${lesson.id}`}
                  className="flex items-center justify-between gap-4 p-5 hover:bg-[#121826] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {done ? (
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-5 h-5 text-slate-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="font-medium text-white">
                        {idx + 1}. {lesson.title}
                      </div>
                      <p className="text-sm text-slate-400 line-clamp-2">{lesson.summary}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                    {lesson.durationMinutes} мин
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Course Tests */}
      {user && courseTests.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Итоговое тестирование</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courseTests.map((test) => (
              <Link
                key={test.id}
                to={`/tests/${test.id}`}
                className="bg-[#0D111A] border border-slate-800 hover:border-slate-600 rounded-xl p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-medium text-white">
                    <ClipboardCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
                    <span>{test.title}</span>
                  </div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    Вопросов: {test.questionCount} · Порог: {test.passingScorePercent}%
                  </div>
                </div>
                <span className="text-sm font-medium text-sky-400 whitespace-nowrap shrink-0">
                  Пройти тест →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
