import { useSyncExternalStore } from 'react';

/** Тема зберігається лише на цьому пристрої (localStorage), у базу не потрапляє. */
export type ThemeChoice = 'system' | 'light' | 'dark';
export const THEME_KEY = 'r5-theme';
const EVENT = 'r5-theme-change';

export const THEME_LABELS: Record<ThemeChoice, string> = {
  system: 'Як у телефоні',
  light: 'Світла',
  dark: 'Темна',
};

export function readTheme(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): ThemeChoice {
  const v = storage?.getItem(THEME_KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
}

/** Яка тема фактично діє з урахуванням налаштувань системи. */
export function resolveTheme(choice: ThemeChoice, systemDark: boolean): 'light' | 'dark' {
  return choice === 'system' ? (systemDark ? 'dark' : 'light') : choice;
}

const darkQuery = () => globalThis.matchMedia?.('(prefers-color-scheme: dark)');

/** Ставить data-theme на <html> і колір рядка стану браузера. */
export function applyTheme(choice: ThemeChoice = readTheme()) {
  const theme = resolveTheme(choice, !!darkQuery()?.matches);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0f1424' : '#172D72');
}

export function setTheme(choice: ThemeChoice) {
  if (choice === 'system') localStorage.removeItem(THEME_KEY);
  else localStorage.setItem(THEME_KEY, choice);
  applyTheme(choice);
  window.dispatchEvent(new Event(EVENT));
}

/** Стежить за зміною теми системи, коли обрано «Як у телефоні». Викликається один раз у main.tsx. */
export function initTheme() {
  applyTheme();
  darkQuery()?.addEventListener('change', () => applyTheme());
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export const useTheme = () =>
  useSyncExternalStore(
    subscribe,
    () => readTheme(),
    () => 'system' as ThemeChoice,
  );
