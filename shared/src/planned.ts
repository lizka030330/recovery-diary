import { isoWeekday } from './day-key.js';
import type { DayKey, Exercise } from './types.js';

/** Дані вправи, потрібні для розрахунку запланованих виконань. Дні — ключі РРРР-ММ-ДД. */
export interface PlanItem {
  slots: Exercise['slots'];
  days: Exercise['days'];
  createdDay: DayKey;
  archivedDay: DayKey | null;
}

/**
 * Скільки виконань заплановано на день (знаменник exerciseLogs.planned).
 * Вправа «ранок і вечір» дає 2, «будь-коли» — 1. Враховуються лише вправи,
 * які вже існували в цей день і ще не були прибрані.
 */
export function plannedForDay(items: PlanItem[], day: DayKey): number {
  const wd = isoWeekday(day);
  return items
    .filter((e) => e.createdDay <= day && (e.archivedDay === null || e.archivedDay > day))
    .filter((e) => e.days.includes(wd))
    .reduce((sum, e) => sum + (e.slots.includes('any') ? 1 : e.slots.length), 0);
}
