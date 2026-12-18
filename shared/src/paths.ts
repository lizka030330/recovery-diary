import type { DayKey } from './types.js';

/** Шляхи до документів і колекцій Firestore — одне місце для клієнта, функцій і тестів. */
export const paths = {
  user: (uid: string) => `users/${uid}`,
  exercises: (uid: string) => `users/${uid}/exercises`,
  exercise: (uid: string, id: string) => `users/${uid}/exercises/${id}`,
  checkins: (uid: string) => `users/${uid}/checkins`,
  checkin: (uid: string, day: DayKey) => `users/${uid}/checkins/${day}`,
  exerciseLogs: (uid: string) => `users/${uid}/exerciseLogs`,
  exerciseLog: (uid: string, day: DayKey) => `users/${uid}/exerciseLogs/${day}`,
  messages: (uid: string) => `users/${uid}/messages`,
  message: (uid: string, day: DayKey) => `users/${uid}/messages/${day}`,
  shares: () => 'shares',
  share: (token: string) => `shares/${token}`,
  viewerGrant: (viewerUid: string) => `viewerGrants/${viewerUid}`,
  aiUsage: (month: string) => `aiUsage/${month}`,
} as const;

/** Ключ запису у exerciseLogs.entries. */
export const logEntryKey = (exerciseId: string, slot: string) => `${exerciseId}_${slot}`;

/** Поточна версія тексту дисклеймера і згоди. */
export const CONSENT_VERSION = '1.0';

/** Максимальний термін дії посилання для перегляду, днів (ФВ-17). */
export const SHARE_MAX_DAYS = 30;
