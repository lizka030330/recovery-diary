import { describe, expect, it } from 'vitest';
import { notTodayExercises, splitByDone, todayItems, todayProgress, type TodaySource } from './today.js';
import type { ExerciseLogEntry } from './types.js';

// 2027-02-01 — понеділок, 2027-02-06 — субота.
const MON = '2027-02-01';
const SAT = '2027-02-06';
const ex = (id: string, over: Partial<TodaySource> = {}): TodaySource => ({
  id,
  name: id,
  slots: ['any'],
  days: [1, 2, 3, 4, 5, 6, 7],
  ...over,
});
const entry = (exerciseId: string, slot: 'any' | 'morning' | 'evening'): ExerciseLogEntry => ({
  exerciseId,
  name: exerciseId,
  slot,
  rating: 'normal',
  doneAt: new Date(),
});

describe('todayItems', () => {
  it('вправа «ранок і вечір» дає два пункти, порядок Ранок → Вечір → Будь-коли', () => {
    const items = todayItems([ex('a'), ex('b', { slots: ['morning', 'evening'] })], MON);
    expect(items.map((i) => i.key)).toEqual(['b_morning', 'b_evening', 'a_any']);
  });
  it('пропускає вправи, не призначені на цей день', () => {
    const items = todayItems([ex('a', { days: [1, 3, 5] }), ex('b')], SAT);
    expect(items.map((i) => i.exercise.id)).toEqual(['b']);
    expect(notTodayExercises([ex('a', { days: [1, 3, 5] }), ex('b')], SAT).map((e) => e.id)).toEqual(['a']);
  });
  it('порожній список — нуль пунктів', () => {
    expect(todayItems([], MON)).toEqual([]);
  });
});

describe('splitByDone / todayProgress', () => {
  const items = todayItems([ex('a'), ex('b', { slots: ['morning', 'evening'] })], MON);
  it('без відміток усе невиконане', () => {
    expect(splitByDone(items, undefined).todo).toHaveLength(3);
    expect(todayProgress(items, {})).toEqual({ done: 0, total: 3 });
  });
  it('ранок відмічено, вечір ще ні', () => {
    const entries = { b_morning: entry('b', 'morning') };
    const { todo, done } = splitByDone(items, entries);
    expect(done.map((d) => d.key)).toEqual(['b_morning']);
    expect(done[0]?.rating).toBe('normal');
    expect(todo.map((t) => t.key)).toEqual(['b_evening', 'a_any']);
    expect(todayProgress(items, entries)).toEqual({ done: 1, total: 3 });
  });
  it('відмітка вже видаленої вправи не рахується', () => {
    expect(todayProgress(items, { gone_any: entry('gone', 'any') })).toEqual({ done: 0, total: 3 });
  });
});
