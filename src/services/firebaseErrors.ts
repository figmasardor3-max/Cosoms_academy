import { FirebaseError } from 'firebase/app';

export function getFriendlyAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'Аккаунт с этим адресом электронной почты уже зарегистрирован. Попробуйте войти.';
      case 'auth/invalid-email':
        return 'Проверьте правильность адреса электронной почты.';
      case 'auth/weak-password':
        return 'Пароль слишком короткий. Используйте не менее 6 символов.';
      case 'auth/user-not-found':
        return 'Пользователь с таким адресом электронной почты не найден.';
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Неверный email или пароль. Проверьте данные и попробуйте снова.';
      case 'auth/too-many-requests':
        return 'Слишком много попыток входа. Пожалуйста, подождите несколько минут и повторите попытку.';
      case 'auth/network-request-failed':
        return 'Не удалось подключиться к серверу авторизации. Проверьте интернет-соединение.';
      case 'auth/operation-not-allowed':
        return 'Вход по email и паролю ещё не включён в настройках Firebase Console (Authentication → Sign-in method → Email/Password).';
      case 'auth/user-disabled':
        return 'Доступ к этой учётной записи временно ограничен.';
      default:
        return 'Не удалось выполнить операцию авторизации. Попробуйте ещё раз.';
    }
  }

  if (error instanceof Error && error.message) {
    if (error.message.includes('Firebase:') || error.message.includes('auth/')) {
      return 'Ошибка авторизации. Проверьте введённые данные и повторите попытку.';
    }
    return error.message;
  }

  return 'Произошла ошибка. Попробуйте повторить действие позже.';
}

export function getFriendlyDataError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'permission-denied':
        return `Нет прав доступа в Firestore (${error.message}).`;
      case 'unavailable':
        return 'Сервис Cloud Firestore временно недоступен. Проверьте подключение к сети.';
      case 'not-found':
        return 'Запрошенный документ или коллекция не найдены.';
      case 'invalid-argument':
        return `Некорректная структура данных при записи в Firestore (${error.message}).`;
      default:
        return `Ошибка Firestore (${error.code}): ${error.message}`;
    }
  }

  if (error instanceof Error && error.message) {
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string | null;
      };
      if (parsed && typeof parsed.error === 'string') {
        const pathPart = parsed.path ? ` [путь: ${parsed.path}]` : '';
        return `Ошибка операции Firestore (${parsed.operationType || 'write'})${pathPart}: ${parsed.error}`;
      }
    } catch {
      // Not a JSON FirestoreErrorInfo string, return exact message below
    }
    return error.message;
  }

  return 'Не удалось выполнить операцию с базой данных.';
}
