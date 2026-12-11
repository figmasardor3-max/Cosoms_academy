import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, authReady } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b ${
      isActive
        ? 'text-white border-sky-400'
        : 'text-slate-300 border-transparent hover:text-white hover:border-slate-500'
    }`;

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#07090E]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
          >
            COSMOS ACADEMY
          </Link>

          {/* Zone 2: 4 single-line nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Основная навигация">
            <NavLink to="/" end className={navLinkClass}>
              Главная
            </NavLink>
            <NavLink to="/courses" className={navLinkClass}>
              Курсы
            </NavLink>
            <NavLink to="/tests" className={navLinkClass}>
              Тесты
            </NavLink>
            <NavLink to="/results" className={navLinkClass}>
              Результаты
            </NavLink>
          </nav>

          {/* Zone 3: 1 primary action + mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            {!authReady ? (
              <span className="px-4 py-2 text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
                Загрузка...
              </span>
            ) : user ? (
              <Link
                to="/profile"
                className="px-4 py-2 text-sm font-medium bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                Профиль
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                Войти
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-300 hover:text-white rounded-lg border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-800 bg-[#0B0F17] px-4 py-4 flex flex-col gap-3"
            aria-label="Мобильное меню"
          >
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Главная
            </Link>
            <Link
              to="/courses"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Курсы
            </Link>
            <Link
              to="/tests"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Тесты
            </Link>
            <Link
              to="/results"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Результаты
            </Link>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#07090E] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-2">
            <div className="font-display font-bold text-white">COSMOS ACADEMY</div>
            <p className="text-slate-400 leading-relaxed max-w-xs">
              Научно-образовательная платформа о космосе для учеников 6–11 классов: астрономия,
              физика космоса и астрохимия.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-medium text-slate-200">Разделы платформы</div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <Link to="/courses" className="hover:text-white transition-colors w-fit">
                Каталог курсов
              </Link>
              <Link to="/tests" className="hover:text-white transition-colors w-fit">
                Интерактивные тесты
              </Link>
              <Link to="/results" className="hover:text-white transition-colors w-fit">
                Результаты и прогресс
              </Link>
              <Link to="/profile" className="hover:text-white transition-colors w-fit">
                Личный профиль
              </Link>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-medium text-slate-200">Научные первоисточники</div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <a
                href="https://science.nasa.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors w-fit"
              >
                NASA Science
              </a>
              <a
                href="https://www.esa.int/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors w-fit"
              >
                European Space Agency (ESA)
              </a>
              <a
                href="https://pubchem.ncbi.nlm.nih.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors w-fit"
              >
                PubChem (NCBI)
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-900">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} COSMOS ACADEMY</span>
            <span>Образовательный проект для школьников 6–11 классов</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
