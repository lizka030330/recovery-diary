import { expect, test } from '@playwright/test';
import { addExercise, noHorizontalScroll, registerFresh } from './helpers';

test.describe('Мої вправи (ФВ-04)', () => {
  test.beforeEach(async ({ page }) => {
    await registerFresh(page);
  });

  test('порожній список і кнопка «Зберегти» без назви неактивна', async ({ page }) => {
    await page.getByRole('link', { name: 'Вправи' }).click();
    await expect(page.getByText('Тут будуть вправи від твого реабілітолога.')).toBeVisible();
    await page.getByRole('link', { name: '+ Додати вправу' }).click();
    await expect(page.locator('button[type=submit]')).toBeDisabled();
  });

  test('додати вправу з нотаткою і відео, відкрити, змінити, видалити і повернути', async ({ page }) => {
    await page.goto('/exercises/new');
    await page.fill('#ex-name', 'Планка на ліктях');
    await page.getByRole('button', { name: 'Підходи: більше' }).click();
    await page.getByRole('radio', { name: 'секунд' }).click();
    await page.click('.chips >> text=Ранок');
    await page.fill('textarea', 'Спина рівна, не прогинатись.');
    await page.fill('input[type=url]', 'https://youtu.be/example');
    await page.click('button[type=submit]');
    await page.waitForURL('**/exercises');

    const card = page.locator('.ex-card', { hasText: 'Планка на ліктях' });
    await expect(card).toContainText('2 × 10 секунд');
    await expect(card.locator('.ex-note-inline')).toHaveText('Спина рівна, не прогинатись.');
    await expect(card.getByRole('link', { name: /Відео техніки/ })).toHaveAttribute('rel', 'noopener noreferrer');

    await card.locator('.ex-card-name').click();
    await expect(page.locator('.note-card')).toContainText('Спина рівна');
    await page.getByRole('link', { name: 'Редагувати' }).click();
    await page.fill('#ex-name', 'Планка коротка');
    await page.click('button[type=submit]');
    await expect(page.locator('h2.ex-title')).toHaveText('Планка коротка');

    await page.getByRole('button', { name: 'Видалити вправу' }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Видалити' }).click();
    await page.waitForURL('**/exercises');
    await expect(page.getByText('«Планка коротка» видалено.')).toBeVisible();
    await page.getByRole('button', { name: 'Повернути' }).click();
    await expect(page.locator('.ex-card', { hasText: 'Планка коротка' })).toBeVisible();
  });

  test('неправильне посилання на відео не зберігається', async ({ page }) => {
    await page.goto('/exercises/new');
    await page.fill('#ex-name', 'Присідання');
    await page.fill('input[type=url]', 'javascript:alert(1)');
    await page.click('button[type=submit]');
    await expect(page.locator('#ex-videoUrl-error')).toBeVisible();
    await expect(page).toHaveURL(/\/exercises\/new/);
  });

  test('стара адреса «Мої вправи» веде на вкладку «Вправи»; 360 px без прокрутки вбік', async ({ page }) => {
    await addExercise(page, 'Розтяжка з дуже довгою назвою, яка не повинна ламати верстку картки');
    await page.goto('/exercises/my');
    await page.waitForURL((u) => u.pathname === '/exercises');
    expect(await noHorizontalScroll(page)).toBe(true);
  });
});
