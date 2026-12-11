import 'dotenv/config';
import { getTelegramWebhookInfo, registerTelegramWebhook } from '../server/telegramBot.ts';

async function main(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const secretToken = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  const baseUrl = process.env.APP_BASE_URL?.trim();

  if (!token || !secretToken || !baseUrl) {
    console.error(
      'Необходимо задать переменные окружения TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET и APP_BASE_URL.'
    );
    process.exit(1);
  }

  console.log('Регистрация Telegram Webhook для:', baseUrl.replace(/\/+$/, '') + '/api/telegram/webhook');
  const setResult = await registerTelegramWebhook({ token, baseUrl, secretToken });
  console.log('Результат setWebhook:', setResult);

  if (!setResult.ok) {
    process.exit(1);
  }

  const info = await getTelegramWebhookInfo(token);
  console.log('Проверка getWebhookInfo:', info);
}

main().catch((err) => {
  console.error('Ошибка установки webhook:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
