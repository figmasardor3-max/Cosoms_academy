import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ExternalLink, Send } from 'lucide-react';
import { SpaceImage } from '../components/SpaceImage';
import { COSMOS_IMAGES } from '../constants/assets';
import { useAuth } from '../context/AuthContext';
import { getPublishedCourses } from '../services/catalogService';
import type { Course } from '../types/cosmos';

const DIRECTIONS = [
  {
    id: 'astronomy',
    title: 'Астрономия',
    image: COSMOS_IMAGES.astronomyPlanets,
    description:
      'Изучение строения Вселенной: от планет Солнечной системы до экзопланет, галактик, чёрных дыр и современной космологии.',
    topics: [
      'Солнечная система и планеты',
      'Эволюция звёзд и галактик',
      'Чёрные дыры и экзопланеты',
      'Основы космологии',
    ],
  },
  {
    id: 'space_physics',
    title: 'Физика космоса',
    image: COSMOS_IMAGES.spacePhysicsGravity,
    description:
      'Фундаментальные законы движения небесных тел, природа электромагнитного излучения и процессы в звёздных недрах.',
    topics: [
      'Гравитация и законы Кеплера',
      'Орбитальная механика',
      'Свет и спектр излучения',
      'Физика звёзд и космическая среда',
    ],
  },
  {
    id: 'astrochemistry',
    title: 'Астрохимия',
    image: COSMOS_IMAGES.astrochemistryNebula,
    description:
      'Химический состав космоса: рождение элементов в звёздах, молекулярные облака, спектроскопия и пребиотические молекулы.',
    topics: [
      'Происхождение химических элементов',
      'Межзвёздные и молекулярные облака',
      'Химия планет и органические молекулы',
      'Астрономическая спектроскопия',
    ],
  },
] as const;

const ADVANTAGES = [
  {
    title: 'Программа для 6–11 классов',
    text: 'Материалы выстроены от наглядных наблюдений к точным физическим и химическим расчётам без упрощений, искажающих науку.',
  },
  {
    title: 'Проверяемые первоисточники',
    text: 'Каждый урок опирается на публикации NASA, ESA и базы данных PubChem с прямыми ссылками на научные разделы.',
  },
  {
    title: 'Честная проверка знаний',
    text: 'Тесты проверяются на стороне сервера, сохраняют историю попыток и показывают подробный разбор каждого ответа.',
  },
  {
    title: 'Отслеживание прогресса',
    text: 'Завершённые уроки и результаты тестов привязаны к вашему профилю и доступны с любого устройства.',
  },
];

const SCIENTIFIC_SOURCES = [
  {
    name: 'NASA Science',
    scope: 'Данные миссий JWST, Hubble, Cassini и справочники по планетам и экзопланетам',
    url: 'https://science.nasa.gov/',
  },
  {
    name: 'European Space Agency (ESA)',
    scope: 'Астрофизика, миссия Gaia, исследования гравитации и космической среды',
    url: 'https://www.esa.int/',
  },
  {
    name: 'PubChem (NCBI)',
    scope: 'Проверенные свойства химических элементов и межзвёздных молекул',
    url: 'https://pubchem.ncbi.nlm.nih.gov/',
  },
];

export function HomePage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublishedCourses()
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch(() => {
        if (active) setCourses([]);
      })
      .finally(() => {
        if (active) setCoursesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const popularCourses = courses.filter((c) => c.popular).slice(0, 3);
  const displayedCourses = popularCourses.length > 0 ? popularCourses : courses.slice(0, 3);

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="border-b border-slate-800/80 bg-[#07090E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="text-xs font-mono tracking-wide text-sky-400">
              Образовательная платформа · 6–11 классы
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.12] text-balance">
              Системное изучение космоса: от планет до молекулярных облаков
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              COSMOS ACADEMY объединяет астрономию, физику космоса и астрохимию в структурированных
              курсах с научными формулами, таблицами, первоисточниками NASA и ESA и проверкой
              знаний.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                Открыть каталог курсов
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              {user ? (
                <Link
                  to="/profile"
                  className="inline-flex items-center px-5 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Перейти в профиль
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center px-5 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Создать аккаунт ученика
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-800 bg-[#0D111A]">
              <SpaceImage
                src={COSMOS_IMAGES.heroObservatory}
                alt="Космическая обсерватория на фоне спиральной галактики и туманности"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Academy */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="max-w-3xl space-y-3">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            О платформе COSMOS ACADEMY
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Академия создана для школьников 6–11 классов, которым интересна реальная наука о
            Вселенной. Вместо поверхностных фактов мы объясняем физические законы орбит, химическую
            эволюцию вещества и устройство наблюдательной астрономии на понятном языке.
          </p>
        </div>
      </section>

      {/* Three Educational Directions */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Три образовательных направления
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Выберите область, чтобы перейти к профильным курсам и урокам.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {DIRECTIONS.map((dir) => (
            <div
              key={dir.id}
              className="bg-[#0D111A] border border-slate-800 rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-800">
                <SpaceImage
                  src={dir.image}
                  alt={dir.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-white">{dir.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{dir.description}</p>
                  <ul className="space-y-1.5 pt-1 text-sm text-slate-400">
                    {dir.topics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2">
                        <span className="text-sky-400 mt-1" aria-hidden="true">
                          •
                        </span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={`/courses?category=${dir.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors w-fit"
                >
                  Курсы направления
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Courses */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Популярные курсы
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Актуальные курсы, опубликованные в базе знаний Cloud Firestore.
            </p>
          </div>
          <Link
            to="/courses"
            className="text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            Все курсы →
          </Link>
        </div>

        {coursesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-64 rounded-2xl bg-[#0D111A] border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : displayedCourses.length === 0 ? (
          <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-slate-200 font-medium">
              <BookOpen className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <span>Каталог курсов готов к наполнению</span>
            </div>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              На текущем этапе подключены авторизация и база данных Firestore. Учебные курсы, уроки
              и тесты будут загружены в коллекцию <span className="font-mono">courses</span> на
              следующем этапе разработки или через Firebase Console.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedCourses.map((course) => (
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
                    <h3 className="font-display text-lg font-semibold text-white group-hover:text-sky-300 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80 tabular-nums">
                    <span>Уроков: {course.lessonCount}</span>
                    <span>~{course.estimatedMinutes} мин</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Advantages */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Преимущества платформы
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ADVANTAGES.map((item) => (
            <div
              key={item.title}
              className="bg-[#0D111A] border border-slate-800 rounded-xl p-6 space-y-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-white">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scientific Sources */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Научные источники
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Учебные материалы составляются на основе открытых публикаций международных научных
            организаций.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SCIENTIFIC_SOURCES.map((source) => (
            <a
              key={source.name}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0D111A] border border-slate-800 hover:border-slate-600 rounded-xl p-6 space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-semibold text-white">{source.name}</h3>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{source.scope}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Telegram Bot Info */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-[#0D111A] border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-violet-400">
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Telegram-навигатор академии</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Быстрый доступ к курсам через Telegram-бота
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Бот на базе grammY поддерживает команды{' '}
              <span className="font-mono text-slate-200">/start</span>,{' '}
              <span className="font-mono text-slate-200">/courses</span>,{' '}
              <span className="font-mono text-slate-200">/website</span> и{' '}
              <span className="font-mono text-slate-200">/help</span> для быстрого перехода к
              разделам Астрономии, Физики космоса и Астрохимии. Подключение webhook запланировано на
              этап серверной части.
            </p>
          </div>
          <Link
            to="/courses"
            className="px-5 py-2.5 rounded-lg border border-slate-700 hover:border-slate-500 text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
          >
            Перейти к курсам
          </Link>
        </div>
      </section>
    </div>
  );
}
