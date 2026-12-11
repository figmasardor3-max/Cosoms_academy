import { COSMOS_IMAGES } from '../constants/assets';
import type { Course, Lesson, Question, TestItem } from '../types/cosmos';

export interface AnswerKeySeed {
  questionId: string;
  testId: string;
  correctOptionId: string;
  explanation: string;
  sourceTitle: string;
  sourceUrl: string;
}

export const SEED_COURSES: Course[] = [
  {
    id: 'course_astronomy_basics',
    title: 'Астрономия: от Солнечной системы к галактикам',
    description:
      'Системный курс о строении Солнечной системы, эволюции звёзд, методах поиска экзопланет, чёрных дырах и крупномасштабной структуре Вселенной.',
    coverImage: COSMOS_IMAGES.astronomyPlanets,
    category: 'astronomy',
    categoryLabel: 'Астрономия',
    recommendedGrades: '6–9 классы',
    lessonOrder: [
      'lesson_astro_1',
      'lesson_astro_2',
      'lesson_astro_3',
      'lesson_astro_4',
    ],
    lessonCount: 4,
    estimatedMinutes: 60,
    published: true,
    popular: true,
    order: 1,
  },
  {
    id: 'course_space_physics',
    title: 'Физика космоса: гравитация, орбиты и излучение',
    description:
      'Законы Кеплера и всемирного тяготения, расчёт космических скоростей, природа света, спектры звёзд и физика солнечного ветра.',
    coverImage: COSMOS_IMAGES.spacePhysicsGravity,
    category: 'space_physics',
    categoryLabel: 'Физика космоса',
    recommendedGrades: '8–11 классы',
    lessonOrder: [
      'lesson_phys_1',
      'lesson_phys_2',
      'lesson_phys_3',
      'lesson_phys_4',
    ],
    lessonCount: 4,
    estimatedMinutes: 70,
    published: true,
    popular: true,
    order: 2,
  },
  {
    id: 'course_astrochemistry',
    title: 'Астрохимия: элементы Вселенной и молекулы в космосе',
    description:
      'Как рождаются химические элементы в недрах звёзд, из чего состоят молекулярные облака и атмосферы планет и как спектроскопия раскрывает состав космоса.',
    coverImage: COSMOS_IMAGES.astrochemistryNebula,
    category: 'astrochemistry',
    categoryLabel: 'Астрохимия',
    recommendedGrades: '8–11 классы',
    lessonOrder: [
      'lesson_chem_1',
      'lesson_chem_2',
      'lesson_chem_3',
      'lesson_chem_4',
    ],
    lessonCount: 4,
    estimatedMinutes: 65,
    published: true,
    popular: true,
    order: 3,
  },
];

export const SEED_LESSONS: Lesson[] = [
  // --- АСТРОНОМИЯ ---
  {
    id: 'lesson_astro_1',
    courseId: 'course_astronomy_basics',
    title: 'Солнечная система и классификация планет',
    summary:
      'Сравниваем планеты земной группы и планеты-гиганты по массе, плотности, атмосфере и расстоянию до Солнца.',
    order: 1,
    durationMinutes: 15,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Две основные группы планет',
      },
      {
        type: 'paragraph',
        text: 'В Солнечной системе восемь планет, которые делятся на два семейства по составу и размеру. Четыре внутренние планеты — Меркурий, Венера, Земля и Марс — относятся к земной группе: они сравнительно невелики, обладают высокой средней плотностью и сложены преимущественно силикатными породами и металлами.',
      },
      {
        type: 'paragraph',
        text: 'Внешние планеты — газовые гиганты Юпитер и Сатурн, а также ледяные гиганты Уран и Нептун — находятся за так называемой снеговой линией. Там было достаточно холодно, чтобы сохранялись водяной лёд, аммиак и метан, поэтому протопланеты быстро набрали большую массу и удержали мощные оболочки из водорода и гелия.',
      },
      {
        type: 'table',
        caption: 'Основные параметры планет Солнечной системы (по данным NASA Planetary Fact Sheet)',
        headers: ['Планета', 'Группа', 'Среднее расстояние, а. е.', 'Период обращения, земн. лет'],
        rows: [
          { cells: ['Меркурий', 'Земная группа', '0,39', '0,24'] },
          { cells: ['Венера', 'Земная группа', '0,72', '0,62'] },
          { cells: ['Земля', 'Земная группа', '1,00', '1,00'] },
          { cells: ['Марс', 'Земная группа', '1,52', '1,88'] },
          { cells: ['Юпитер', 'Газовый гигант', '5,20', '11,86'] },
          { cells: ['Сатурн', 'Газовый гигант', '9,54', '29,45'] },
          { cells: ['Уран', 'Ледяной гигант', '19,19', '84,02'] },
          { cells: ['Нептун', 'Ледяной гигант', '30,07', '164,8'] },
        ],
      },
      {
        type: 'callout',
        title: 'Что такое астрономическая единица (а. е.)?',
        text: '1 астрономическая единица равна среднему расстоянию от Земли до Солнца — приблизительно 149,6 млн км. В этих единицах удобно измерять расстояния внутри планетных систем.',
      },
    ],
    sources: [
      {
        title: 'Solar System Exploration — Planets',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/solar-system/planets/',
      },
    ],
  },
  {
    id: 'lesson_astro_2',
    courseId: 'course_astronomy_basics',
    title: 'Эволюция звёзд и диаграмма Герцшпрунга — Рассела',
    summary:
      'От протозвёздного облака к главной последовательности, красным гигантам, белым карликам и сверхновым.',
    order: 2,
    durationMinutes: 15,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Как рождается и живёт звезда',
      },
      {
        type: 'paragraph',
        text: 'Звёзды формируются при гравитационном сжатии холодных плотных участков газопылевых облаков. Когда температура в ядре достигает примерно 10–15 миллионов кельвинов, запускается термоядерное превращение водорода в гелий. Давление излучения и горячего газа уравновешивает силу тяжести — звезда выходит на главную последовательность.',
      },
      {
        type: 'formula',
        label: 'Связь светимости, радиуса и температуры звезды (закон Стефана — Больцмана)',
        expression: 'L = 4π · R² · σ · T⁴',
        explanation:
          'Где L — полная светимость звезды, R — её радиус, T — эффективная температура поверхности в кельвинах, σ — постоянная Стефана — Больцмана.',
      },
      {
        type: 'paragraph',
        text: 'Дальнейшая судьба звезды целиком зависит от её начальной массы. Звёзды типа Солнца после истощения водорода в ядре расширяются в красные гиганты, сбрасывают внешнюю оболочку в виде планетарной туманности и оставляют плотное ядро — белый карлик. Звёзды с массой свыше 8 масс Солнца завершают эволюцию вспышкой сверхновой, образуя нейтронную звезду или чёрную дыру.',
      },
    ],
    sources: [
      {
        title: 'Stars — Life Cycle and Classification',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/universe/stars/',
      },
    ],
  },
  {
    id: 'lesson_astro_3',
    courseId: 'course_astronomy_basics',
    title: 'Экзопланеты и методы их обнаружения',
    summary:
      'Как телескопы Kepler, TESS и JWST открывают планеты у других звёзд с помощью транзитов и лучевых скоростей.',
    order: 3,
    durationMinutes: 15,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Почему увидеть экзопланету напрямую трудно',
      },
      {
        type: 'paragraph',
        text: 'Экзопланеты — это планеты, обращающиеся вокруг других звёзд. Звезда ярче своей планеты в миллионы или миллиарды раз, поэтому напрямую сфотографировать далёкую планету удаётся лишь в редких случаях. Большинство из более чем 5500 подтверждённых экзопланет открыты косвенными методами.',
      },
      {
        type: 'table',
        caption: 'Основные методы поиска экзопланет',
        headers: ['Метод', 'Что измеряют астрономы', 'Какую характеристику определяют'],
        rows: [
          {
            cells: [
              'Транзитный метод',
              'Периодическое падение блеска звезды при прохождении планеты перед диском',
              'Радиус планеты и орбитальный период',
            ],
          },
          {
            cells: [
              'Метод лучевых скоростей',
              'Смещение спектральных линий звезды из-за её колебаний вокруг общего центра масс',
              'Минимальную массу планеты',
            ],
          },
          {
            cells: [
              'Прямое получение изображений',
              'Свет самой планеты с подавлением блеска звезды коронографом',
              'Спектр атмосферы и орбиту',
            ],
          },
        ],
      },
      {
        type: 'callout',
        title: 'Обитаемая зона',
        text: 'Обитаемой зоной называют область вокруг звезды, где планета с подходящей атмосферой получает столько тепла, что на её поверхности может существовать жидкая вода.',
      },
    ],
    sources: [
      {
        title: 'Exoplanets — How We Find Them',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/exoplanets/',
      },
    ],
  },
  {
    id: 'lesson_astro_4',
    courseId: 'course_astronomy_basics',
    title: 'Галактики, чёрные дыры и расширение Вселенной',
    summary:
      'Типы галактик, сверхмассивные чёрные дыры в их ядрах и закон Хаббла — Леметра.',
    order: 4,
    durationMinutes: 15,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Мир галактик',
      },
      {
        type: 'paragraph',
        text: 'Галактика — это гигантская гравитационно связанная система из звёзд, межзвёздного газа, пыли и тёмной материи. По морфологии выделяют спиральные (как наш Млечный Путь), эллиптические и неправильные галактики. В центрах большинства крупных галактик находятся сверхмассивные чёрные дыры с массами от миллионов до миллиардов масс Солнца.',
      },
      {
        type: 'image',
        src: COSMOS_IMAGES.heroObservatory,
        alt: 'Спиральная галактика и туманность в наблюдениях космического телескопа',
        caption: 'Глубокие космические обзоры позволяют изучать далёкие галактики и области звездообразования.',
      },
      {
        type: 'formula',
        label: 'Закон Хаббла — Леметра для далёких галактик',
        expression: 'v = H₀ · d',
        explanation:
          'Скорость удаления далёкой галактики v прямо пропорциональна расстоянию d до неё; коэффициент H₀ — постоянная Хаббла (около 67–73 км/с на мегапарсек).',
      },
    ],
    sources: [
      {
        title: 'Galaxies and Black Holes',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/universe/galaxies/',
      },
      {
        title: 'ESA Science & Exploration — Cosmology',
        organization: 'ESA',
        url: 'https://www.esa.int/Science_Exploration/Space_Science',
      },
    ],
  },

  // --- ФИЗИКА КОСМОСА ---
  {
    id: 'lesson_phys_1',
    courseId: 'course_space_physics',
    title: 'Гравитация и законы Кеплера',
    summary:
      'Как закон всемирного тяготения Ньютона объясняет эллиптические орбиты планет и спутников.',
    order: 1,
    durationMinutes: 18,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Сила гравитации и движение по орбите',
      },
      {
        type: 'paragraph',
        text: 'Любые два тела во Вселенной притягиваются друг к другу с силой, пропорциональной произведению их масс и обратно пропорциональной квадрату расстояния между их центрами. Именно гравитация удерживает планеты вокруг Солнца, Луну вокруг Земли и звёзды внутри галактик.',
      },
      {
        type: 'formula',
        label: 'Закон всемирного тяготения Ньютона',
        expression: 'F = G · (M · m) / r²',
        explanation:
          'G ≈ 6,674 · 10⁻¹¹ Н·м²/кг² — гравитационная постоянная, M и m — массы тел, r — расстояние между их центрами масс.',
      },
      {
        type: 'paragraph',
        text: 'Иоганн Кеплер сформулировал три закона движения планет: орбиты представляют собой эллипсы (в одном из фокусов находится Солнце); радиус-вектор планеты за равные промежутки времени заметает равные площади (в перигелии планета движется быстрее, чем в афелии); квадраты периодов обращения планет относятся как кубы больших полуосей их орбит.',
      },
    ],
    sources: [
      {
        title: 'Orbits and Kepler’s Laws',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/solar-system/',
      },
    ],
  },
  {
    id: 'lesson_phys_2',
    courseId: 'course_space_physics',
    title: 'Орбитальная механика и космические скорости',
    summary:
      'Выводим первую и вторую космические скорости и разбираем устройство геостационарной орбиты.',
    order: 2,
    durationMinutes: 18,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Сколько нужно разогнать ракету, чтобы выйти на орбиту?',
      },
      {
        type: 'paragraph',
        text: 'Чтобы спутник не упал обратно на планету, а двигался по круговой орбите, центростремительное ускорение должно обеспечиваться силой тяжести. Приравнивая силу гравитации к центростремительной силе, получаем формулу первой космической скорости.',
      },
      {
        type: 'formula',
        label: 'Первая и вторая космические скорости',
        expression: 'v₁ = √(G · M / R) ≈ 7,91 км/с   |   v₂ = √(2 · G · M / R) ≈ 11,19 км/с',
        explanation:
          'Для Земли: v₁ ≈ 7,91 км/с выводит аппарат на низкую круговую орбиту (без учёта сопротивления атмосферы), а v₂ ≈ 11,19 км/с позволяет преодолеть земное тяготение.',
      },
      {
        type: 'table',
        caption: 'Примеры космических орбит Земли',
        headers: ['Тип орбиты', 'Высота над поверхностью', 'Назначение'],
        rows: [
          {
            cells: [
              'Низкая околоземная (LEO)',
              '200–2000 км',
              'МКС (~400 км), телескоп Hubble, спутники ДЗЗ',
            ],
          },
          {
            cells: [
              'Средняя околоземная (MEO)',
              '2000–35 786 км',
              'Навигационные системы (ГЛОНАСС, GPS, Galileo)',
            ],
          },
          {
            cells: [
              'Геостационарная (GEO)',
              '35 786 км',
              'Спутники связи и метеорологии, неподвижные над экватором',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Basics of Space Flight — Orbital Mechanics',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/learn/basics-of-space-flight/',
      },
    ],
  },
  {
    id: 'lesson_phys_3',
    courseId: 'course_space_physics',
    title: 'Свет, электромагнитный спектр и излучение звёзд',
    summary:
      'Почему звёзды разного цвета и как закон смещения Вина позволяет измерить температуру фотосферы.',
    order: 3,
    durationMinutes: 17,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Электромагнитное излучение как главный источник сведений о космосе',
      },
      {
        type: 'paragraph',
        text: 'Почти всю информацию о далёких звёздах и галактиках учёные получают по электромагнитному излучению: от радиоволн и инфракрасного диапазона до видимого света, ультрафиолета, рентгеновских и гамма-лучей. В вакууме все эти волны распространяются со скоростью света c ≈ 299 792 км/с.',
      },
      {
        type: 'formula',
        label: 'Закон смещения Вина',
        expression: 'λ_max = b / T',
        explanation:
          'Длина волны максимума излучения λ_max обратно пропорциональна температуре T (постоянная Вина b ≈ 2,898 · 10⁻³ м·К). Горячие звёзды кажутся бело-голубыми, а более холодные — оранжевыми и красными.',
      },
      {
        type: 'callout',
        title: 'Почему инфракрасные телескопы видят сквозь пыль?',
        text: 'Межзвёздная пыль сильно рассеивает короткие волны видимого и ультрафиолетового света, но длинноволновое инфракрасное излучение проходит сквозь пылевые облака гораздо свободнее. Поэтому телескоп JWST работает в инфракрасном диапазоне.',
      },
    ],
    sources: [
      {
        title: 'James Webb Space Telescope — Infrared Astronomy',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/mission/webb/',
      },
    ],
  },
  {
    id: 'lesson_phys_4',
    courseId: 'course_space_physics',
    title: 'Физика звёзд и космическая среда',
    summary:
      'Термоядерный синтез в недрах звёзд, солнечный ветер и защита Земли магнитосферой.',
    order: 4,
    durationMinutes: 17,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Источник энергии звёзд и космическая погода',
      },
      {
        type: 'paragraph',
        text: 'В ядре Солнца при температуре около 15 млн кельвинов и колоссальном давлении происходит протон-протонный цикл: четыре ядра водорода (протона) в цепочке реакций превращаются в одно ядро гелия-4. Масса образовавшегося ядра гелия примерно на 0,7% меньше суммы масс исходных протонов — этот дефект массы выделяется в виде энергии по формуле E = Δm·c².',
      },
      {
        type: 'paragraph',
        text: 'Межпланетное пространство не является идеальной пустотой: Солнце непрерывно испускает поток заряженных частиц (в основном протонов и электронов) со скоростью 300–800 км/с — солнечный ветер. Магнитное поле Земли формирует магнитосферу, которая отклоняет большую часть этих частиц, защищая атмосферу, а у полюсов вызывает полярные сияния.',
      },
    ],
    sources: [
      {
        title: 'The Sun and Space Weather',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/sun/',
      },
    ],
  },

  // --- АСТРОХИМИЯ ---
  {
    id: 'lesson_chem_1',
    courseId: 'course_astrochemistry',
    title: 'Происхождение химических элементов во Вселенной',
    summary:
      'Первичный нуклеосинтез, синтез углерода и железа в звёздах и рождение тяжёлых элементов при взрывах сверхновых.',
    order: 1,
    durationMinutes: 16,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Откуда взялись атомы таблицы Менделеева?',
      },
      {
        type: 'paragraph',
        text: 'В первые минуты после Большого взрыва (первичный нуклеосинтез) сформировались почти исключительно самые лёгкие ядра: водород (~75% по массе) и гелий (~25% по массе), а также следы лития. Все более тяжёлые элементы — углерод, азот, кислород, кремний, железо — образовались позднее внутри звёзд и при их гибели.',
      },
      {
        type: 'table',
        caption: 'Происхождение ключевых химических элементов',
        headers: ['Элементы', 'Астрофизический процесс', 'Где происходит'],
        rows: [
          { cells: ['Водород (H), Гелий (He)', 'Первичный нуклеосинтез', 'Ранняя Вселенная'] },
          {
            cells: [
              'Углерод (C), Кислород (O)',
              'Тройная гелиевая реакция и последующий синтез',
              'Ядра звёзд на поздних стадиях',
            ],
          },
          {
            cells: [
              'Железо (Fe), Никель (Ni)',
              'Термоядерное горение кремния',
              'Массивные звёзды перед коллапсом',
            ],
          },
          {
            cells: [
              'Золото (Au), Уран (U)',
              'Быстрый захват нейтронов (r-процесс)',
              'Слияния нейтронных звёзд и вспышки сверхновых',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Periodic Table of Elements in Astrophysics',
        organization: 'PubChem (NCBI)',
        url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/',
      },
    ],
  },
  {
    id: 'lesson_chem_2',
    courseId: 'course_astrochemistry',
    title: 'Межзвёздные молекулы и молекулярные облака',
    summary:
      'Почему в холодном разреженном космосе образуются молекулы H₂, CO, H₂O и как пыль защищает их от распада.',
    order: 2,
    durationMinutes: 16,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Химические фабрики в глубоком космосе',
      },
      {
        type: 'paragraph',
        text: 'Хотя средняя плотность межзвёздной среды крайне мала, в гигантских молекулярных облаках температура опускается до 10–20 К, а концентрация частиц достигает 10²–10⁶ молекул в кубическом сантиметре. Пылевые зёрна из силикатов и углерода экранируют внутренние области облака от жёсткого ультрафиолетового излучения звёзд, позволяя молекулам выживать.',
      },
      {
        type: 'image',
        src: COSMOS_IMAGES.astrochemistryNebula,
        alt: 'Плотные столбы молекулярного газа и пыли в области звездообразования',
        caption: 'Молекулярные облака служат колыбелью новых звёзд и планетных систем.',
      },
      {
        type: 'paragraph',
        text: 'Самая распространённая молекула во Вселенной — молекулярный водород (H₂), который эффективно образуется прямо на поверхности холодных пылевых зёрен. Второй по распространённости молекулой является монооксид углерода (CO), по радиоизлучению которого астрономы картируют молекулярные облака. Также в космосе обнаружены вода (H₂O), аммиак (NH₃), метанол (CH₃OH) и десятки других соединений.',
      },
    ],
    sources: [
      {
        title: 'Carbon Monoxide — Chemical Properties',
        organization: 'PubChem (NCBI)',
        url: 'https://pubchem.ncbi.nlm.nih.gov/compound/Carbon-monoxide',
      },
    ],
  },
  {
    id: 'lesson_chem_3',
    courseId: 'course_astrochemistry',
    title: 'Химия атмосфер планет и органические молекулы',
    summary:
      'Сравнительная химия Земли, Венеры, Марса и Титана, а также органика в кометах и метеоритах.',
    order: 3,
    durationMinutes: 16,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Почему атмосферы соседних планет так различаются',
      },
      {
        type: 'paragraph',
        text: 'Химический состав атмосферы зависит от массы планеты, температуры, вулканической активности и наличия жизни. На Венере и Марсе атмосфера на ~95–96% состоит из углекислого газа (CO₂), но на Венере из-за колоссального давления (~92 бар) возникает мощнейший парниковый эффект с температурой поверхности около 465 °C.',
      },
      {
        type: 'paragraph',
        text: 'Удивительный пример органической химии — Титан, крупнейший спутник Сатурна. Его плотная атмосфера состоит в основном из азота (N₂) и метана (CH₄), а при температуре около 94 К на поверхности текут реки и озёра из жидкого метана и этана. В углеродистых метеоритах (хондритах) учёные находят аминокислоты — строительные блоки белков, доказывающие, что пребиотическая химия широко распространена в космосе.',
      },
    ],
    sources: [
      {
        title: 'Titan — Atmosphere and Organic Chemistry',
        organization: 'NASA Science',
        url: 'https://science.nasa.gov/saturn/moons/titan/',
      },
      {
        title: 'Methane — Molecular Summary',
        organization: 'PubChem (NCBI)',
        url: 'https://pubchem.ncbi.nlm.nih.gov/compound/Methane',
      },
    ],
  },
  {
    id: 'lesson_chem_4',
    courseId: 'course_astrochemistry',
    title: 'Спектроскопия в астрохимии',
    summary:
      'Как линии поглощения и излучения работают как химические отпечатки пальцев звёзд, облаков и экзопланет.',
    order: 4,
    durationMinutes: 17,
    published: true,
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Уникальный спектральный код каждого атома и молекулы',
      },
      {
        type: 'paragraph',
        text: 'Электроны в атомах и колебания/вращения в молекулах могут принимать только строго определённые дискретные значения энергии. Когда свет проходит через холодный газ, вещество поглощает фотоны строго определённых длин волн — в спектре появляются тёмные линии поглощения (абсорбции). Нагретый разреженный газ, наоборот, излучает яркие линии на тех же частотах.',
      },
      {
        type: 'formula',
        label: 'Связь энергии фотона с частотой и длиной волны',
        expression: 'E = h · ν = (h · c) / λ',
        explanation:
          'Где h ≈ 6,626 · 10⁻³⁴ Дж·с — постоянная Планка, ν — частота, λ — длина волны, c — скорость света. Разность энергетических уровней ΔE задаёт точную длину волны спектральной линии.',
      },
      {
        type: 'paragraph',
        text: 'Во время транзита экзопланеты перед звездой часть звёздного света проходит сквозь атмосферу планеты. Инфракрасная трансмиссионная спектроскопия с помощью телескопа JWST позволяет обнаруживать в атмосферах далёких миров пары воды (H₂O), углекислый газ (CO₂), метан (CH₄) и диоксид серы (SO₂).',
      },
    ],
    sources: [
      {
        title: 'Spectroscopy — Fingerprints of Elements',
        organization: 'ESA',
        url: 'https://www.esa.int/Science_Exploration/Space_Science',
      },
    ],
  },
];

export const SEED_TESTS: TestItem[] = [
  {
    id: 'test_astronomy_basics',
    courseId: 'course_astronomy_basics',
    title: 'Итоговый тест: Астрономия',
    description:
      'Проверка знаний по Солнечной системе, эволюции звёзд, экзопланетам и структуре Вселенной.',
    category: 'astronomy',
    recommendedGrades: '6–9 классы',
    questionCount: 5,
    passingScorePercent: 60,
    published: true,
  },
  {
    id: 'test_space_physics',
    courseId: 'course_space_physics',
    title: 'Итоговый тест: Физика космоса',
    description:
      'Задания по закону всемирного тяготения, космическим скоростям, закону Вина и физике Солнца.',
    category: 'space_physics',
    recommendedGrades: '8–11 классы',
    questionCount: 5,
    passingScorePercent: 60,
    published: true,
  },
  {
    id: 'test_astrochemistry',
    courseId: 'course_astrochemistry',
    title: 'Итоговый тест: Астрохимия',
    description:
      'Вопросы по происхождению химических элементов, молекулярным облакам, химии планет и спектроскопии.',
    category: 'astrochemistry',
    recommendedGrades: '8–11 классы',
    questionCount: 5,
    passingScorePercent: 60,
    published: true,
  },
];

export const SEED_QUESTIONS: Question[] = [
  // Astronomy test
  {
    id: 'q_astro_1',
    testId: 'test_astronomy_basics',
    order: 1,
    prompt: 'Какие планеты Солнечной системы относятся к планетам земной группы?',
    options: [
      { id: 'a', text: 'Меркурий, Венера, Земля, Марс' },
      { id: 'b', text: 'Юпитер, Сатурн, Уран, Нептун' },
      { id: 'c', text: 'Земля, Марс, Юпитер, Сатурн' },
      { id: 'd', text: 'Венера, Земля, Уран, Нептун' },
    ],
    points: 20,
  },
  {
    id: 'q_astro_2',
    testId: 'test_astronomy_basics',
    order: 2,
    prompt: 'Что означает 1 астрономическая единица (а. е.)?',
    options: [
      { id: 'a', text: 'Расстояние, которое свет проходит за один год' },
      { id: 'b', text: 'Среднее расстояние от Земли до Солнца (~149,6 млн км)' },
      { id: 'c', text: 'Расстояние от Солнца до Нептуна' },
      { id: 'd', text: 'Диаметр орбиты Луны вокруг Земли' },
    ],
    points: 20,
  },
  {
    id: 'q_astro_3',
    testId: 'test_astronomy_basics',
    order: 3,
    prompt: 'Какой параметр определяет, станет ли звезда в конце эволюции белым карликом или взорвётся как сверхновая?',
    options: [
      { id: 'a', text: 'Расстояние звезды от центра галактики' },
      { id: 'b', text: 'Количество планет вокруг звезды' },
      { id: 'c', text: 'Начальная масса звезды' },
      { id: 'd', text: 'Скорость вращения галактики' },
    ],
    points: 20,
  },
  {
    id: 'q_astro_4',
    testId: 'test_astronomy_basics',
    order: 4,
    prompt: 'Что фиксирует транзитный метод поиска экзопланет?',
    options: [
      { id: 'a', text: 'Небольшое периодическое падение блеска звезды при прохождении планеты по её диску' },
      { id: 'b', text: 'Радиосигналы от поверхности планеты' },
      { id: 'c', text: 'Изменение массы звезды со временем' },
      { id: 'd', text: 'Столкновение астероидов на орбите' },
    ],
    points: 20,
  },
  {
    id: 'q_astro_5',
    testId: 'test_astronomy_basics',
    order: 5,
    prompt: 'Что описывает закон Хаббла — Леметра (v = H₀ · d)?',
    options: [
      { id: 'a', text: 'Зависимость массы звезды от её светимости' },
      { id: 'b', text: 'Прямую пропорциональность скорости удаления далёкой галактики и расстояния до неё' },
      { id: 'c', text: 'Связь периода обращения планеты с её температурой' },
      { id: 'd', text: 'Уменьшение силы гравитации внутри галактики' },
    ],
    points: 20,
  },

  // Space physics test
  {
    id: 'q_phys_1',
    testId: 'test_space_physics',
    order: 1,
    prompt: 'Как изменится сила гравитационного притяжения между двумя телами, если расстояние между их центрами увеличить в 2 раза?',
    options: [
      { id: 'a', text: 'Уменьшится в 2 раза' },
      { id: 'b', text: 'Увеличится в 2 раза' },
      { id: 'c', text: 'Уменьшится в 4 раза' },
      { id: 'd', text: 'Не изменится' },
    ],
    points: 20,
  },
  {
    id: 'q_phys_2',
    testId: 'test_space_physics',
    order: 2,
    prompt: 'Чему приблизительно равна первая космическая скорость у поверхности Земли (без учёта атмосферы)?',
    options: [
      { id: 'a', text: '3,14 км/с' },
      { id: 'b', text: '7,91 км/с' },
      { id: 'c', text: '11,19 км/с' },
      { id: 'd', text: '29,8 км/с' },
    ],
    points: 20,
  },
  {
    id: 'q_phys_3',
    testId: 'test_space_physics',
    order: 3,
    prompt: 'В какой точке орбиты вокруг Солнца планета движется быстрее всего согласно второму закону Кеплера?',
    options: [
      { id: 'a', text: 'В афелии (дальней точке орбиты)' },
      { id: 'b', text: 'В перигелии (ближайшей к Солнцу точке орбиты)' },
      { id: 'c', text: 'Скорость постоянна на всей эллиптической орбите' },
      { id: 'd', text: 'Только на экваторе Солнца' },
    ],
    points: 20,
  },
  {
    id: 'q_phys_4',
    testId: 'test_space_physics',
    order: 4,
    prompt: 'Какой цвет имеют звёзды с самой высокой температурой поверхности согласно закону смещения Вина?',
    options: [
      { id: 'a', text: 'Красный' },
      { id: 'b', text: 'Оранжевый' },
      { id: 'c', text: 'Бело-голубой' },
      { id: 'd', text: 'Зелёный' },
    ],
    points: 20,
  },
  {
    id: 'q_phys_5',
    testId: 'test_space_physics',
    order: 5,
    prompt: 'Какая реакция является основным источником энергии в ядре Солнца?',
    options: [
      { id: 'a', text: 'Горение водорода в кислороде' },
      { id: 'b', text: 'Деление тяжёлых ядер урана' },
      { id: 'c', text: 'Термоядерный синтез гелия из водорода (протон-протонный цикл)' },
      { id: 'd', text: 'Радиоактивный распад железа' },
    ],
    points: 20,
  },

  // Astrochemistry test
  {
    id: 'q_chem_1',
    testId: 'test_astrochemistry',
    order: 1,
    prompt: 'Какие два химических элемента образовались в наибольшем количестве при первичном нуклеосинтезе после Большого взрыва?',
    options: [
      { id: 'a', text: 'Углерод и кислород' },
      { id: 'b', text: 'Водород и гелий' },
      { id: 'c', text: 'Железо и кремний' },
      { id: 'd', text: 'Азот и неон' },
    ],
    points: 20,
  },
  {
    id: 'q_chem_2',
    testId: 'test_astrochemistry',
    order: 2,
    prompt: 'Какая молекула является самой распространённой в межзвёздных молекулярных облаках?',
    options: [
      { id: 'a', text: 'Молекулярный водород (H₂)' },
      { id: 'b', text: 'Углекислый газ (CO₂)' },
      { id: 'c', text: 'Озон (O₃)' },
      { id: 'd', text: 'Хлороводород (HCl)' },
    ],
    points: 20,
  },
  {
    id: 'q_chem_3',
    testId: 'test_astrochemistry',
    order: 3,
    prompt: 'Какую роль в молекулярных облаках играют частицы космической пыли?',
    options: [
      { id: 'a', text: 'Разрушают все молекулы при столкновениях' },
      { id: 'b', text: 'Экранируют облако от жёсткого УФ-излучения и служат поверхностью для синтеза H₂' },
      { id: 'c', text: 'Полностью состоят из жидкой воды' },
      { id: 'd', text: 'Превращают железо в водород' },
    ],
    points: 20,
  },
  {
    id: 'q_chem_4',
    testId: 'test_astrochemistry',
    order: 4,
    prompt: 'Из каких соединений преимущественно состоят реки и озёра на поверхности спутника Сатурна Титана?',
    options: [
      { id: 'a', text: 'Из жидкой воды с солями' },
      { id: 'b', text: 'Из жидкого метана и этана' },
      { id: 'c', text: 'Из расплавленной серы' },
      { id: 'd', text: 'Из жидкого кислорода' },
    ],
    points: 20,
  },
  {
    id: 'q_chem_5',
    testId: 'test_astrochemistry',
    order: 5,
    prompt: 'Какой метод позволяет астрохимикам определять состав атмосфер экзопланет на расстоянии десятков и сотен световых лет?',
    options: [
      { id: 'a', text: 'Гравитационное взвешивание образцов' },
      { id: 'b', text: 'Спектроскопия (анализ линий поглощения и излучения)' },
      { id: 'c', text: 'Магнитометрия с Земли' },
      { id: 'd', text: 'Сейсмография поверхности' },
    ],
    points: 20,
  },
];

export const SEED_ANSWER_KEYS: AnswerKeySeed[] = [
  {
    questionId: 'q_astro_1',
    testId: 'test_astronomy_basics',
    correctOptionId: 'a',
    explanation:
      'Меркурий, Венера, Земля и Марс — четыре внутренние каменистые планеты земной группы. Юпитер и Сатурн — газовые гиганты, Уран и Нептун — ледяные гиганты.',
    sourceTitle: 'NASA Solar System — Planets',
    sourceUrl: 'https://science.nasa.gov/solar-system/planets/',
  },
  {
    questionId: 'q_astro_2',
    testId: 'test_astronomy_basics',
    correctOptionId: 'b',
    explanation:
      '1 астрономическая единица равна среднему расстоянию от Земли до Солнца (~149,6 млн км). Расстояние света за год называется световым годом.',
    sourceTitle: 'NASA Solar System',
    sourceUrl: 'https://science.nasa.gov/solar-system/',
  },
  {
    questionId: 'q_astro_3',
    testId: 'test_astronomy_basics',
    correctOptionId: 'c',
    explanation:
      'Начальная масса звезды определяет её внутреннее давление, температуру и финальную стадию: маломассивные звёзды становятся белыми карликами, а звёзды с массой >8 масс Солнца взрываются как сверхновые.',
    sourceTitle: 'NASA — Stars',
    sourceUrl: 'https://science.nasa.gov/universe/stars/',
  },
  {
    questionId: 'q_astro_4',
    testId: 'test_astronomy_basics',
    correctOptionId: 'a',
    explanation:
      'При прохождении (транзите) планеты между звездой и наблюдателем планета перекрывает малую часть диска звезды, вызывая периодическое ослабление её яркости.',
    sourceTitle: 'NASA Exoplanets',
    sourceUrl: 'https://science.nasa.gov/exoplanets/',
  },
  {
    questionId: 'q_astro_5',
    testId: 'test_astronomy_basics',
    correctOptionId: 'b',
    explanation:
      'Закон Хаббла — Леметра отражает расширение Вселенной: чем дальше от нас галактика, тем быстрее она удаляется (v = H₀ · d).',
    sourceTitle: 'NASA — Galaxies',
    sourceUrl: 'https://science.nasa.gov/universe/galaxies/',
  },
  {
    questionId: 'q_phys_1',
    testId: 'test_space_physics',
    correctOptionId: 'c',
    explanation:
      'По закону всемирного тяготения F = G·M·m / r² сила обратно пропорциональна квадрату расстояния, поэтому при увеличении r в 2 раза сила падает в 2² = 4 раза.',
    sourceTitle: 'NASA Solar System',
    sourceUrl: 'https://science.nasa.gov/solar-system/',
  },
  {
    questionId: 'q_phys_2',
    testId: 'test_space_physics',
    correctOptionId: 'b',
    explanation:
      'Первая космическая скорость для Земли v₁ = √(GM/R) ≈ 7,91 км/с, а вторая космическая скорость (убегания) равна ~11,19 км/с.',
    sourceTitle: 'NASA Basics of Space Flight',
    sourceUrl: 'https://science.nasa.gov/learn/basics-of-space-flight/',
  },
  {
    questionId: 'q_phys_3',
    testId: 'test_space_physics',
    correctOptionId: 'b',
    explanation:
      'Согласно второму закону Кеплера радиус-вектор заметает равные площади за равное время, следовательно, ближе к Солнцу (в перигелии) скорость планеты максимальна.',
    sourceTitle: 'NASA Basics of Space Flight',
    sourceUrl: 'https://science.nasa.gov/learn/basics-of-space-flight/',
  },
  {
    questionId: 'q_phys_4',
    testId: 'test_space_physics',
    correctOptionId: 'c',
    explanation:
      'По закону Вина λ_max = b / T чем выше температура T, тем короче длина волны максимума излучения, смещаясь в синюю и ультрафиолетовую область.',
    sourceTitle: 'NASA JWST',
    sourceUrl: 'https://science.nasa.gov/mission/webb/',
  },
  {
    questionId: 'q_phys_5',
    testId: 'test_space_physics',
    correctOptionId: 'c',
    explanation:
      'В недрах Солнца энергия выделяется за счёт термоядерного синтеза ядер гелия-4 из протонов водорода (протон-протонный цикл).',
    sourceTitle: 'NASA Sun',
    sourceUrl: 'https://science.nasa.gov/sun/',
  },
  {
    questionId: 'q_chem_1',
    testId: 'test_astrochemistry',
    correctOptionId: 'b',
    explanation:
      'В первые минуты после Большого взрыва синтезировались главным образом водород (~75% по массе) и гелий (~25%). Более тяжёлые элементы рождались уже в звёздах.',
    sourceTitle: 'PubChem Periodic Table',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/',
  },
  {
    questionId: 'q_chem_2',
    testId: 'test_astrochemistry',
    correctOptionId: 'a',
    explanation:
      'Молекулярный водород (H₂) — самая распространённая молекула во Вселенной; на втором месте находится монооксид углерода (CO).',
    sourceTitle: 'PubChem Compound',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/Carbon-monoxide',
  },
  {
    questionId: 'q_chem_3',
    testId: 'test_astrochemistry',
    correctOptionId: 'b',
    explanation:
      'Межзвёздная пыль поглощает разрушительный ультрафиолет звёзд, а на холодной поверхности пылинок атомы водорода встречаются и образуют молекулы H₂.',
    sourceTitle: 'ESA Space Science',
    sourceUrl: 'https://www.esa.int/Science_Exploration/Space_Science',
  },
  {
    questionId: 'q_chem_4',
    testId: 'test_astrochemistry',
    correctOptionId: 'b',
    explanation:
      'При низкой температуре Титана (~94 К) вода замерзает твёрже камня, а жидкую фазу на поверхности образуют углеводороды — метан (CH₄) и этан (C₂H₆).',
    sourceTitle: 'NASA Titan',
    sourceUrl: 'https://science.nasa.gov/saturn/moons/titan/',
  },
  {
    questionId: 'q_chem_5',
    testId: 'test_astrochemistry',
    correctOptionId: 'b',
    explanation:
      'Каждый атом и молекула поглощают и излучают свет на уникальных длинах волн, поэтому спектроскопия позволяет точно определять химический состав далёких объектов.',
    sourceTitle: 'ESA Space Science',
    sourceUrl: 'https://www.esa.int/Science_Exploration/Space_Science',
  },
];
