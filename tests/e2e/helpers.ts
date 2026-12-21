import { expect, type Page } from '@playwright/test';

/** Новий користувач у емуляторі: реєстрація поштою і згода (ФВ-01, ФВ-02). */
export async function registerFresh(page: Page) {
  const email = `e2e${Date.now()}${Math.floor(Math.random() * 1000)}@r5.test`;
  await page.goto('/register');
  await page.fill('input[type=email]', email);
  const pw = page.locator('input[type=password]');
  await pw.nth(0).fill('пароль1234');
  await pw.nth(1).fill('пароль1234');
  await page.click('button[type=submit]');
  await page.waitForURL('**/onboarding');
  await page.check('.consent input');
  await page.click('button.primary');
  await page.waitForURL((u) => u.pathname === '/');
  return email;
}

const DAY_NAMES: Record<number, string> = {
  1: 'понеділок',
  2: 'вівторок',
  3: 'середа',
  4: 'четвер',
  5: 'пʼятниця',
  6: 'субота',
  7: 'неділя',
};

/** Сьогоднішній день тижня за ISO (1 — понеділок) у часовому поясі тестів. */
export function todayIso(): number {
  const wd = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' })).getDay();
  return wd === 0 ? 7 : wd;
}

/** Додає вправу через форму. onlyDay — залишити лише один день тижня. */
export async function addExercise(page: Page, name: string, opts: { slots?: string[]; onlyDay?: number } = {}) {
  await page.goto('/exercises/new');
  await page.fill('#ex-name', name);
  for (const s of opts.slots ?? []) await page.click(`.chips >> text=${s}`);
  if (opts.onlyDay) await page.click(`role=button[name="${DAY_NAMES[opts.onlyDay]}"]`);
  await page.click('button[type=submit]');
  await page.waitForURL('**/exercises');
  await expect(page.locator('h1')).toHaveText('Вправи');
}

/** Немає горизонтальної прокрутки (адаптивність, НФВ). */
export async function noHorizontalScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}
