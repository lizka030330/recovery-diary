import { expect, test } from '@playwright/test';
import { registerFresh } from './helpers';

test.describe('Вхід і згода (ФВ-01, ФВ-02)', () => {
  test('екран входу: Google, пошта і телефон; форма пошти з’являється після натискання', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Увійти через Google' })).toBeVisible();
    await expect(page.locator('input[type=email]')).toBeHidden();
    await page.getByRole('button', { name: 'Увійти з email' }).click();
    await expect(page.locator('input[type=email]')).toBeVisible();
    await expect(page.getByRole('link', { name: /номером телефону/ })).toBeVisible();
  });

  test('без входу застосунок веде на екран входу', async ({ page }) => {
    await page.goto('/exercises');
    await page.waitForURL('**/login');
  });

  test('реєстрація: без згоди далі не пускає, зі згодою відкриває Головну', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[type=email]', `consent${Date.now()}@r5.test`);
    const pw = page.locator('input[type=password]');
    await pw.nth(0).fill('пароль1234');
    await pw.nth(1).fill('пароль1234');
    await page.click('button[type=submit]');
    await page.waitForURL('**/onboarding');
    await expect(page.getByRole('button', { name: 'Почати шлях' })).toBeDisabled();
    await page.check('.consent input');
    await page.getByRole('button', { name: 'Почати шлях' }).click();
    await page.waitForURL((u) => u.pathname === '/');
    await expect(page.locator('h1')).toHaveText('Головна');
  });

  test('короткий пароль відхиляється', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[type=email]', `short${Date.now()}@r5.test`);
    const pw = page.locator('input[type=password]');
    await pw.nth(0).fill('123');
    await pw.nth(1).fill('123');
    await page.click('button[type=submit]');
    await expect(page.locator('[role=alert]').first()).toBeVisible();
    await expect(page).toHaveURL(/\/register/);
  });

  test('вихід з підтвердженням повертає на екран входу', async ({ page }) => {
    await registerFresh(page);
    await page.getByRole('link', { name: 'Ще' }).click();
    await page.locator('button.logout').click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Вийти' }).click();
    await page.waitForURL('**/login');
  });
});
