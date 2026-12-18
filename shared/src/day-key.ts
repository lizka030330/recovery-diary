import type { DayKey, IsoWeekday } from './types.js';

/**
 * Повертає ключ дня (РРРР-ММ-ДД) для моменту `date` у часовому поясі користувача,
 * щоб клієнт і Cloud Functions однаково визначали, до якого дня належить запис.
 */
export function dayKey(date: Date, timeZone: string): DayKey {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** День тижня за ISO (1 — понеділок … 7 — неділя) для ключа дня. */
export function isoWeekday(day: DayKey): IsoWeekday {
  const d = new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 — неділя
  return (d === 0 ? 7 : d) as IsoWeekday;
}

/** Зсуває ключ дня на n днів (n може бути від'ємним). */
export function addDays(day: DayKey, n: number): DayKey {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Ключ місяця РРРР-ММ (ідентифікатор aiUsage). */
export const monthKey = (day: DayKey) => day.slice(0, 7);
