import { isoWeekday } from './day-key.js';
import { logEntryKey } from './paths.js';
import type { DayKey, ExerciseLogEntry, IsoWeekday, Rating, Slot } from './types.js';

/** Мінімум даних вправи, потрібний для списку на сьогодні. */
export interface TodaySource {
  id: string;
  name: string;
  slots: Slot[];
  days: IsoWeekday[];
}

/** Одне виконання на сьогодні: вправа «ранок і вечір» дає два пункти. */
export interface TodayItem<E extends TodaySource = TodaySource> {
  key: string;
  slot: Slot;
  exercise: E;
}

export const SLOT_ORDER: Slot[] = ['morning', 'evening', 'any'];

/**
 * Пункти на день (ФВ-05): лише вправи, призначені на цей день тижня.
 * Вправа «ранок і вечір» з'являється в обох блоках.
 */
export function todayItems<E extends TodaySource>(exercises: E[], day: DayKey): TodayItem<E>[] {
  const wd = isoWeekday(day);
  const items: TodayItem<E>[] = [];
  for (const slot of SLOT_ORDER) {
    for (const e of exercises) {
      if (e.days.includes(wd) && e.slots.includes(slot)) {
        items.push({ key: logEntryKey(e.id, slot), slot, exercise: e });
      }
    }
  }
  return items;
}

/** Вправи, яких сьогодні немає в програмі (показуються згорнутим списком «Не сьогодні»). */
export function notTodayExercises<E extends TodaySource>(exercises: E[], day: DayKey): E[] {
  const wd = isoWeekday(day);
  return exercises.filter((e) => !e.days.includes(wd));
}

/** Ділить пункти на ще не виконані і виконані (з оцінкою). */
export function splitByDone<E extends TodaySource, T>(
  items: TodayItem<E>[],
  entries: Record<string, ExerciseLogEntry<T>> | undefined,
) {
  const todo: TodayItem<E>[] = [];
  const done: (TodayItem<E> & { rating: Rating })[] = [];
  for (const it of items) {
    const entry = entries?.[it.key];
    if (entry) done.push({ ...it, rating: entry.rating });
    else todo.push(it);
  }
  return { todo, done };
}

/** «N з M» для картки «Вправи сьогодні». Відмітки вже видалених вправ не рахуються. */
export function todayProgress<E extends TodaySource, T>(
  items: TodayItem<E>[],
  entries: Record<string, ExerciseLogEntry<T>> | undefined,
) {
  const { done } = splitByDone(items, entries);
  return { done: done.length, total: items.length };
}

export const RATING_LABELS: Record<Rating, string> = { easy: 'Легко', normal: 'Нормально', painful: 'Боляче' };
export const RATINGS: Rating[] = ['easy', 'normal', 'painful'];
