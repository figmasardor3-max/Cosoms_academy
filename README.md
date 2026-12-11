# COSMOS ACADEMY

Образовательная веб-платформа о космосе для учеников 6–11 классов (Астрономия, Физика космоса, Астрохимия) с авторизацией, сохранением прогресса, серверной проверкой тестов и Telegram-ботом.

## Архитектура

Приложение работает как **единый Node.js-сервис** (`server.ts` на базе Express + TypeScript):
- Обслуживает собранный React-сайт из папки `dist/` (с fallback для React Router).
- Предоставляет REST API (`POST /api/tests/:testId/submit` с проверкой Firebase ID Token, расчётом баллов на сервере и защитой от повторной отправки `submissionKey`).
- Принимает Telegram Webhook (`POST /api/telegram/webhook`) через библиотеку `grammy` с проверкой `X-Telegram-Bot-Api-Secret-Token` и защитой от повторной обработки `update_id`.
- Предоставляет endpoint проверки работоспособности `GET /api/health`.
- Использует Cloud Firestore и Firebase Authentication как внешний облачный сервис.

## Переменные окружения

Скопируйте `.env.example` в `.env` для локального запуска или задайте переменные в Railway (**Variables**). Никогда не добавляйте реальные ключи и `.env` в GitHub.

| Переменная | Назначение |
| --- | --- |
| `PORT` | Порт запуска Express (Railway задаёт автоматически) |
| `APP_BASE_URL` | Публичный HTTPS-адрес сайта (используется в ссылках Telegram-бота) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | JSON-ключ сервисного аккаунта Firebase (одной строкой, только на сервере) |
| `FIREBASE_DATABASE_ID` | Идентификатор базы Firestore (если используется именованная база, отличная от `(default)`) |
| `TELEGRAM_BOT_TOKEN` | Токен бота от `@BotFather` |
| `TELEGRAM_WEBHOOK_SECRET` | Секретная строка (от 16 символов) для проверки заголовка `X-Telegram-Bot-Api-Secret-Token` |

## Локальный запуск

```bash
npm install
npm run dev
```

Проверка сборки и типов:

```bash
npm run lint
npm run build
npm run start
```

## Редактирование контента через Firebase Console

Собственная админ-панель не используется: курсы (`courses`), уроки (`lessons`), тесты (`tests`), вопросы (`questions`) и эталонные ответы (`testAnswerKeys`) хранятся в Cloud Firestore и редактируются напрямую через Firebase Console. Для начальной загрузки базовых курсов войдите в профиль под аккаунтом администратора и нажмите кнопку публикации каталога.

## Размещение на Railway через GitHub

1. Синхронизируйте проект из Google AI Studio с вашим репозиторием GitHub (убедитесь, что `.env` и JSON-файлы сервисного аккаунта не попали в репозиторий).
2. Войдите в Railway, создайте новый проект (**Deploy from GitHub repo**) и выберите репозиторий COSMOS ACADEMY.
3. Railway автоматически применит `railway.json`: выполнит `npm run build`, запустит `npm run start` и будет проверять `/api/health`.
4. В разделе **Variables** добавьте `FIREBASE_SERVICE_ACCOUNT_JSON`, `FIREBASE_DATABASE_ID`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` и `APP_BASE_URL` (после генерации домена).
5. В разделе **Settings → Networking** сгенерируйте публичный HTTPS-домен и укажите его в `APP_BASE_URL`.
6. После успешного деплоя зарегистрируйте Telegram Webhook, выполнив `npm run telegram:webhook` (или запрос к `setWebhook` в Telegram Bot API), и проверьте статус через `getWebhookInfo`.
