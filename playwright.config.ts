import { defineConfig, devices } from '@playwright/test';

/**
 * Функціональні тести в браузері (План тестування, Т4: ФТ-01…).
 * Запуск: `npm run test:e2e` — піднімає емулятори Auth і Firestore, сайт на порту 5174
 * і проганяє тести у встановленому Google Chrome на екрані 360 px (найменший телефон з Вимог).
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'http://localhost:5174',
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    viewport: { width: 360, height: 780 },
    locale: 'uk-UA',
    timezoneId: 'Europe/Kyiv',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev -w web -- --port 5174 --strictPort',
    url: 'http://localhost:5174',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
