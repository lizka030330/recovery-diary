import { describe, expect, it } from 'vitest';
import { cleanCode, formatPhone, normalizePhone } from './phone';

describe('normalizePhone', () => {
  it.each([
    ['0991234567', '+380991234567'],
    ['099 123 45 67', '+380991234567'],
    ['(099) 123-45-67', '+380991234567'],
    ['380991234567', '+380991234567'],
    ['+380 99 123 45 67', '+380991234567'],
    ['991234567', '+380991234567'],
    ['+48 512 345 678', '+48512345678'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each(['', '099123', '09912345678', '+38099123456', 'телефон', '+1234'])('відхиляє «%s»', (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe('formatPhone і cleanCode', () => {
  it('гарно показує український номер', () => {
    expect(formatPhone('+380991234567')).toBe('+380 99 123 45 67');
  });
  it('залишає інші номери як є', () => {
    expect(formatPhone('+48512345678')).toBe('+48512345678');
  });
  it('лишає в коді лише 6 цифр', () => {
    expect(cleanCode('123 456')).toBe('123456');
    expect(cleanCode('1234567')).toBe('123456');
  });
});
