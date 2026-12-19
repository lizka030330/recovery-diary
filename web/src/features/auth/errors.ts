/** Українські повідомлення для кодів помилок Firebase Authentication. */
const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Перевір адресу пошти — схоже, в ній помилка.',
  'auth/missing-email': 'Введи адресу пошти.',
  'auth/missing-password': 'Введи пароль.',
  'auth/user-not-found': 'Неправильна пошта або пароль.',
  'auth/wrong-password': 'Неправильна пошта або пароль.',
  'auth/invalid-credential': 'Неправильна пошта або пароль.',
  'auth/invalid-login-credentials': 'Неправильна пошта або пароль.',
  'auth/email-already-in-use': 'З цією поштою вже є обліковий запис. Спробуй увійти.',
  'auth/weak-password': 'Пароль занадто простий. Потрібно щонайменше 8 символів.',
  'auth/too-many-requests': 'Забагато спроб. Зачекай кілька хвилин і спробуй ще раз.',
  'auth/network-request-failed': 'Немає з’єднання з інтернетом. Перевір мережу і спробуй ще раз.',
  'auth/user-disabled': 'Цей обліковий запис вимкнено.',
  'auth/popup-blocked': 'Браузер заблокував вікно входу Google. Дозволь спливні вікна або спробуй ще раз.',
  'auth/account-exists-with-different-credential':
    'Ця пошта вже зареєстрована іншим способом. Увійди тим способом, який обрано під час реєстрації.',
  'auth/operation-not-allowed': 'Цей спосіб входу поки вимкнено.',
  'auth/requires-recent-login': 'З міркувань безпеки увійди ще раз і повтори зміну пароля.',
  'auth/internal-error': 'Щось пішло не так. Спробуй ще раз.',
  'auth/invalid-phone-number': 'Перевір номер телефону — схоже, в ньому помилка.',
  'auth/missing-phone-number': 'Введи номер телефону.',
  'auth/invalid-verification-code': 'Неправильний код. Перевір SMS і спробуй ще раз.',
  'auth/missing-verification-code': 'Введи код з SMS.',
  'auth/code-expired': 'Код застарів. Надішли новий.',
  'auth/session-expired': 'Код застарів. Надішли новий.',
  'auth/quota-exceeded': 'На сьогодні вичерпано ліміт SMS. Спробуй пізніше або увійди іншим способом.',
  'auth/captcha-check-failed': 'Не вдалося перевірити, що ти не робот. Онови сторінку і спробуй ще раз.',
  'auth/invalid-app-credential': 'Не вдалося перевірити, що ти не робот. Онови сторінку і спробуй ще раз.',
};

/** Помилки, після яких нічого показувати не треба (людина сама закрила вікно Google). */
const SILENT = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled']);

export function authErrorMessage(err: unknown): string | null {
  const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : '';
  if (SILENT.has(code)) return null;
  return MESSAGES[code] ?? 'Щось пішло не так. Спробуй ще раз.';
}
