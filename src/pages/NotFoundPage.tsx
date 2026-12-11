import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
      <div className="font-mono text-sm text-sky-400">404</div>
      <h1 className="font-display text-3xl font-bold text-white">Страница не найдена</h1>
      <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
        Запрошенный адрес не существует или был перемещён. Вернитесь на главную страницу или в
        каталог курсов.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
        >
          На главную
        </Link>
        <Link
          to="/courses"
          className="px-5 py-2.5 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 font-medium text-sm transition-colors"
        >
          Каталог курсов
        </Link>
      </div>
    </div>
  );
}
