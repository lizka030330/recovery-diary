export const PASSWORD_MIN = 8;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (v: string) => EMAIL_RE.test(v.trim());

/** Повертає текст помилки для форми реєстрації або null, якщо все гаразд. */
export function validateRegistration(email: string, password: string, confirm: string): string | null {
  if (!isEmail(email)) return 'Перевір адресу пошти — схоже, в ній помилка.';
  if (password.length < PASSWORD_MIN) return `Пароль має містити щонайменше ${PASSWORD_MIN} символів.`;
  if (password !== confirm) return 'Паролі не збігаються.';
  return null;
}

/** Перевірка форми зміни пароля. */
export function validatePasswordChange(current: string, next: string, confirm: string): string | null {
  if (!current) return 'Введи поточний пароль.';
  if (next.length < PASSWORD_MIN) return `Новий пароль має містити щонайменше ${PASSWORD_MIN} символів.`;
  if (next === current) return 'Новий пароль має відрізнятися від поточного.';
  if (next !== confirm) return 'Паролі не збігаються.';
  return null;
}
