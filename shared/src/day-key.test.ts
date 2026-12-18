import { describe, expect, it } from 'vitest';
import { dayKey } from './day-key.js';

describe('dayKey', () => {
  it('чек-ін о 23:30 за Києвом належить до того самого дня', () => {
    // 23:30 за Києвом взимку = 21:30 UTC
    expect(dayKey(new Date('2027-01-10T21:30:00Z'), 'Europe/Kyiv')).toBe('2027-01-10');
  });

  it('після опівночі за Києвом — вже наступний день', () => {
    // 00:30 за Києвом = 22:30 UTC попереднього дня
    expect(dayKey(new Date('2027-01-10T22:30:00Z'), 'Europe/Kyiv')).toBe('2027-01-11');
  });
});
