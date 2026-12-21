/**
 * Типи документів Cloud Firestore («Модель даних Firestore», розділ 2).
 * T — тип мітки часу: Timestamp у Firestore SDK, Date у тестах і seed-даних.
 */

/** Ключ дня у форматі РРРР-ММ-ДД (ідентифікатор документів чек-іну, відміток і повідомлень). */
export type DayKey = string;

export type Zone = 'green' | 'yellow' | 'red';
export type Slot = 'any' | 'morning' | 'evening';
export type Unit = 'reps' | 'sec' | 'min';
export type Rating = 'easy' | 'normal' | 'painful';
/** День тижня за ISO: 1 — понеділок … 7 — неділя. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type FallbackReason = 'limit' | 'timeout' | 'api_error' | 'refusal' | 'validation';

/** users/{uid} */
export interface UserProfile<T = Date> {
  createdAt: T;
  timeZone: string;
  consent: { version: string; acceptedAt: T } | null;
}

/** users/{uid}/exercises/{exerciseId} */
export interface Exercise<T = Date> {
  name: string;
  sets: number;
  amount: number;
  unit: Unit;
  slots: Slot[];
  days: IsoWeekday[];
  note?: string;
  videoUrl?: string;
  archived: boolean;
  archivedAt: T | null;
  createdAt: T;
  updatedAt: T;
}

/** Чотири оцінки чек-іну, кожна — ціле число 0–10. */
export interface CheckinScores {
  pain: number;
  sleep: number;
  energy: number;
  mood: number;
}

/** users/{uid}/checkins/{РРРР-ММ-ДД} */
export interface Checkin<T = Date> extends CheckinScores {
  readiness: number;
  baseZone: Zone;
  zone: Zone;
  painRule: boolean;
  configVersion: string;
  updatedAt: T;
}

export interface ExerciseLogEntry<T = Date> {
  exerciseId: string;
  name: string;
  slot: Slot;
  rating: Rating;
  doneAt: T;
}

/** users/{uid}/exerciseLogs/{РРРР-ММ-ДД}; ключ entries — "{exerciseId}_{slot}". */
export interface ExerciseLog<T = Date> {
  entries: Record<string, ExerciseLogEntry<T>>;
  planned: number;
  /** Ключ відмітки, зміненої останнім записом (правила перевіряють саме її). */
  lastKey?: string;
  updatedAt: T;
}

/** users/{uid}/messages/{РРРР-ММ-ДД}; пише лише Cloud Function. */
export interface DailyMessage<T = Date> {
  text: string;
  source: 'ai' | 'template';
  zone: Zone;
  model: string | null;
  latencyMs: number | null;
  fallbackReason: FallbackReason | null;
  createdAt: T;
}

/** shares/{token} */
export interface Share<T = Date> {
  ownerUid: string;
  label: string;
  createdAt: T;
  expiresAt: T;
  revoked: boolean;
}

/** viewerGrants/{viewerUid} */
export interface ViewerGrant<T = Date> {
  token: string;
  ownerUid: string;
  createdAt: T;
}

/** aiUsage/{РРРР-ММ} */
export interface AiUsage {
  count: number;
}
