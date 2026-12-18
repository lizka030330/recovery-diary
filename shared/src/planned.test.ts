import { describe, expect, it } from 'vitest';
import { plannedForDay, type PlanItem } from './planned.js';
import { addDays, isoWeekday } from './day-key.js';

const all = [1, 2, 3, 4, 5, 6, 7] as PlanItem['days'];

describe('plannedForDay', () => {
  it('«ранок і вечір» рахується двічі, «будь-коли» — один раз', () => {
    const items: PlanItem[] = [
      { slots: ['morning', 'evening'], days: all, createdDay: '2027-01-01', archivedDay: null },
      { slots: ['any'], days: all, createdDay: '2027-01-01', archivedDay: null },
    ];
    expect(plannedForDay(items, '2027-01-10')).toBe(3);
  });

  it('не рахує вправи до створення і після архівування', () => {
    const items: PlanItem[] = [{ slots: ['any'], days: all, createdDay: '2027-01-05', archivedDay: '2027-01-08' }];
    expect(plannedForDay(items, '2027-01-04')).toBe(0);
    expect(plannedForDay(items, '2027-01-05')).toBe(1);
    expect(plannedForDay(items, '2027-01-08')).toBe(0);
  });

  it('враховує дні тижня', () => {
    // 2027-01-11 — понеділок
    expect(isoWeekday('2027-01-11')).toBe(1);
    const items: PlanItem[] = [{ slots: ['any'], days: [1, 3, 5], createdDay: '2027-01-01', archivedDay: null }];
    expect(plannedForDay(items, '2027-01-11')).toBe(1);
    expect(plannedForDay(items, addDays('2027-01-11', 1))).toBe(0);
  });
});
