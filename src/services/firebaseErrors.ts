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
    // Do not expose raw Firebase technical strings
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
        return 'У вас нет прав для выполнения этого действия или просмотра этих материалов.';
      case 'unavailable':
        return 'Сервис базы данных временно недоступен. Проверьте подключение к сети.';
      case 'not-found':
        return 'Запрошенный материал не найден.';
      default:
        return 'Не удалось загрузить данные. Попробуйте обновить страницу.';
    }
  }
  return 'Не удалось загрузить данные. Попробуйте обновить страницу.';
}
