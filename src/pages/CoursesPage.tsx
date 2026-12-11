import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { SpaceImage } from '../components/SpaceImage';
import { useAuth } from '../context/AuthContext';
import { getPublishedCourses } from '../services/catalogService';
import { getFriendlyDataError } from '../services/firebaseErrors';
import { getUserLessonProgress } from '../services/progressService';
import type { Course, CourseCategory, LessonProgress } from '../types/cosmos';

type CategoryFilter = 'all' | CourseCategory;

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Все направления' },
  { id: 'astronomy', label: 'Астрономия' },
  { id: 'space_physics', label: 'Физика космоса' },
  { id: 'astrochemistry', label: 'Астрохимия' },
];

export function CoursesPage() {
  const { user, authReady } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') as CategoryFilter | null;

  const [filter, setFilter] = useState<CategoryFilter>(
    initialCat && ['astronomy', 'space_physics', 'astrochemistry'].includes(initialCat)
      ? initialCat
      : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressList, setProgressList] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const param = searchParams.get('category') as CategoryFilter | null;
    if (param && ['astronomy', 'space_physics', 'astrochemistry'].includes(param)) {
      setFilter(param);
    } else if (!param) {
      setFilter('all');
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getPublishedCourses()
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch((err) => {
        if (active) setError(getFriendlyDataError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!authReady || !user) {
      setProgressList([]);
      return;
    }
    getUserLessonProgress(user.uid)
      .then((list) => {
        if (active) setProgressList(list);
      })
      .catch(() => {
        if (active) setProgressList([]);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const handleFilterChange = (next: CategoryFilter) => {
    setFilter(next);
    if (next === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: next });
    }
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCat = filter === 'all' || course.category === filter;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [courses, filter, searchQuery]);

  const getCourseCompletionPercent = (course: Course) => {
    if (!user || course.lessonCount <= 0) return null;
    const completedInCourse = progressList.filter(
      (p) => p.courseId === course.id && p.completed
    ).length;
    return Math.min(100, Math.round((completedInCourse / course.lessonCount) * 100));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-800/80 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Каталог курсов</h1>
        <p className="text-sm sm:text-base text-slate-400">
          Изучайте астрономию, физику космоса и астрохимию по программе для 6–11 классов.
        </p>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-[#0D111A] border border-slate-800 rounded-xl w-fit"
          role="tablist"
          aria-label="Фильтр по направлениям"
        >
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => handleFilterChange(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск курса..."
            aria-label="Поиск курса"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0D111A] border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400"
          />
        </div>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-sky-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            {courses.length === 0 ? 'Курсы пока не добавлены в базу данных' : 'Курсы не найдены'}
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            {courses.length === 0
              ? 'Опубликованные курсы считываются из коллекции courses в Cloud Firestore. Учебный контент будет загружен на этапе наполнения курсов.'
              : 'Попробуйте изменить выбранное направление или поисковый запрос.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const pct = getCourseCompletionPercent(course);
            return (
              <Link
                key={course.id}
                to={`/courses/${course.id}`}
                className="group bg-[#0D111A] border border-slate-800 hover:border-slate-600 rounded-2xl overflow-hidden flex flex-col transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-800">
                  <SpaceImage
                    src={course.coverImage}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{course.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.recommendedGrades}</span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-white group-hover:text-sky-300 transition-colors">
                      {course.title}
                    </h2>
                    <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-slate-800/80">
                    {pct !== null && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                          <span>Прогресс</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-sky-400 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                      <span>Уроков: {course.lessonCount}</span>
                      <span>~{course.estimatedMinutes} мин</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
