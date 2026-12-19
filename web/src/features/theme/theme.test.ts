import { describe, expect, it } from 'vitest';
import { readTheme, resolveTheme } from './theme';

const store = (v: string | null) => ({ getItem: () => v });

describe('тема', () => {
  it('за замовчуванням — як у системі', () => {
    expect(readTheme(store(null))).toBe('system');
    expect(readTheme(store('щось-не-те'))).toBe('system');
  });
  it('зчитує збережений вибір', () => {
    expect(readTheme(store('dark'))).toBe('dark');
    expect(readTheme(store('light'))).toBe('light');
  });
  it('«як у телефоні» йде за налаштуванням системи', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});
