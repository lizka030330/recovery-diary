import { FirebaseError } from 'firebase/app';

/** Помилка запису, яку можна показати користувачу як є. */
export class SaveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SaveError';
  }
}

export const OFFLINE_TEXT = 'Немає інтернету. Під’єднайся і спробуй ще раз.';
export const TIMEOUT_TEXT = 'Не вдалося зберегти: сервер не відповідає. Перевір інтернет і спробуй ще раз.';

/** Скільки чекати відповіді сервера на запис, мс. */
export const SAVE_TIMEOUT_MS = 15_000;

/** Текст помилки Firestore українською. */
export function saveErrorText(err: unknown): string {
  if (err instanceof SaveError) return err.message;
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'permission-denied':
        return 'Немає доступу до цих даних. Увійди знову і повтори.';
      case 'unauthenticated':
        return 'Сесія завершилась. Увійди знову.';
      case 'unavailable':
      case 'deadline-exceeded':
        return TIMEOUT_TEXT;
      case 'not-found':
        return 'Цей запис уже видалено.';
    }
  }
  return 'Щось пішло не так. Спробуй ще раз.';
}

/**
 * Виконує запис у Firestore. Без інтернету не починає його зовсім
 * (робота без мережі поза межами роботи, ФВ-19), а якщо сервер мовчить
 * довше SAVE_TIMEOUT_MS — повертає зрозумілу помилку.
 */
export async function runWrite<T>(write: () => Promise<T>, timeoutMs = SAVE_TIMEOUT_MS): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new SaveError(OFFLINE_TEXT);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new SaveError(TIMEOUT_TEXT)), timeoutMs);
  });
  try {
    return await Promise.race([write(), timeout]);
  } catch (err) {
    throw new SaveError(saveErrorText(err));
  } finally {
    clearTimeout(timer);
  }
}
