import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { SpaceImage } from '../components/SpaceImage';
import { useAuth } from '../context/AuthContext';
import { getLessonById, getLessonsForCourse } from '../services/catalogService';
import { getFriendlyDataError } from '../services/firebaseErrors';
import { getUserLessonProgress, setLessonCompleted } from '../services/progressService';
import type { Lesson } from '../types/cosmos';

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [siblings, setSiblings] = useState<Lesson[]>([]);
  const [completed, setCompleted] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!lessonId || !user) return;
      setLoading(true);
      setError(null);
      try {
        const found = await getLessonById(lessonId);
        if (!active) return;
        setLesson(found);

        if (found) {
          const [courseLessons, progressList] = await Promise.all([
            getLessonsForCourse(found.courseId),
            getUserLessonProgress(user.uid),
          ]);
          if (!active) return;
          setSiblings(courseLessons);
          const prog = progressList.find((p) => p.lessonId === lessonId);
          setCompleted(Boolean(prog?.completed));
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
  }, [lessonId, user]);

  const handleToggleCompleted = async () => {
    if (!user || !lesson) return;
    setToggling(true);
    try {
      const next = !completed;
      await setLessonCompleted(user.uid, lesson.courseId, lesson.id, next);
      setCompleted(next);
    } catch (err) {
      setError(getFriendlyDataError(err));
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-72 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-sm text-rose-200">
          {error}
        </div>
        <Link to="/courses" className="text-sm text-sky-400 hover:text-sky-300">
          ← Вернуться к курсам
        </Link>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Урок не найден</h1>
        <Link to="/courses" className="text-sm text-sky-400 hover:text-sky-300">
          ← Вернуться к каталогу курсов
        </Link>
      </div>
    );
  }

  const currentIndex = siblings.findIndex((s) => s.id === lesson.id);
  const prevLesson = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-4 border-b border-slate-800/80 pb-6">
        <Link
          to={`/courses/${lesson.courseId}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          К программе курса
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
          <span>Урок {lesson.order}</span>
          <span aria-hidden="true">·</span>
          <span>Время изучения: ~{lesson.durationMinutes} мин</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-white text-balance">
          {lesson.title}
        </h1>
        <p className="text-base text-slate-300 leading-relaxed max-w-3xl">{lesson.summary}</p>
      </div>

      {/* Lesson Scientific Content Blocks */}
      <div className="space-y-6">
        {lesson.blocks.map((block, index) => {
          switch (block.type) {
            case 'heading':
              return block.level === 2 ? (
                <h2
                  key={index}
                  className="font-display text-xl sm:text-2xl font-semibold text-white pt-4"
                >
                  {block.text}
                </h2>
              ) : (
                <h3 key={index} className="font-display text-lg font-semibold text-slate-100 pt-2">
                  {block.text}
                </h3>
              );

            case 'paragraph':
              return (
                <p key={index} className="text-slate-200 leading-[1.75] max-w-[70ch]">
                  {block.text}
                </p>
              );

            case 'formula':
              return (
                <div
                  key={index}
                  className="bg-[#0D111A] border border-slate-800 rounded-xl p-5 space-y-2"
                >
                  <div className="text-xs text-slate-400">{block.label}</div>
                  <div className="font-mono text-lg sm:text-xl text-sky-300 overflow-x-auto">
                    {block.expression}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{block.explanation}</p>
                </div>
              );

            case 'table':
              return (
                <div
                  key={index}
                  className="bg-[#0D111A] border border-slate-800 rounded-xl overflow-hidden"
                >
                  {block.caption && (
                    <div className="px-4 py-3 border-b border-slate-800 text-xs font-medium text-slate-300">
                      {block.caption}
                    </div>
                  )}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#121826] text-slate-300 text-xs">
                        <tr>
                          {block.headers.map((header, hi) => (
                            <th key={hi} className="px-4 py-3 font-medium">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-slate-200 tabular-nums">
                        {block.rows.map((row, ri) => {
                          const cells = Array.isArray(row) ? row : row.cells;
                          return (
                            <tr key={ri}>
                              {cells.map((cell, ci) => (
                                <td key={ci} className="px-4 py-3">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );

            case 'image':
              return (
                <figure
                  key={index}
                  className="bg-[#0D111A] border border-slate-800 rounded-2xl overflow-hidden"
                >
                  <SpaceImage
                    src={block.src}
                    alt={block.alt}
                    className="w-full max-h-[420px] object-cover"
                  />
                  {block.caption && (
                    <figcaption className="px-4 py-3 text-xs text-slate-400 border-t border-slate-800">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );

            case 'callout':
              return (
                <div
                  key={index}
                  className="bg-[#0D111A] border border-slate-700/80 rounded-xl p-5 space-y-1.5"
                >
                  <div className="font-medium text-white text-sm">{block.title}</div>
                  <p className="text-sm text-slate-300 leading-relaxed">{block.text}</p>
                </div>
              );
          }
        })}
      </div>

      {/* Scientific Sources */}
      {lesson.sources.length > 0 && (
        <section className="border-t border-slate-800 pt-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-white">Научные источники</h2>
          <ul className="space-y-2 text-sm">
            {lesson.sources.map((src, i) => (
              <li key={i}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 transition-colors"
                >
                  <span>
                    {src.organization}: {src.title}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Completion Control & Lesson Navigation */}
      <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleToggleCompleted}
          disabled={toggling}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            completed
              ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>{completed ? 'Урок пройден' : 'Отметить урок пройденным'}</span>
        </button>

        <div className="flex items-center gap-4 text-sm">
          {prevLesson && (
            <Link
              to={`/lessons/${prevLesson.id}`}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Предыдущий
            </Link>
          )}
          {nextLesson && (
            <Link
              to={`/lessons/${nextLesson.id}`}
              className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium transition-colors"
            >
              Следующий урок
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
