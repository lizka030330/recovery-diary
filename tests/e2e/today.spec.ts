import { expect, test } from '@playwright/test';
import { addExercise, registerFresh, todayIso } from './helpers';

test.describe('Вправи на сьогодні (ФВ-05)', () => {
  test('«Виконано» з оцінкою, зміна оцінки, скасування і «N з M» на Головній', async ({ page }) => {
    await registerFresh(page);
    await expect(page.locator('.today-card')).toContainText('Додай вправи');

    const other = todayIso() === 1 ? 2 : 1;
    await addExercise(page, 'Планка', { slots: ['Ранок', 'Вечір'] });
    await addExercise(page, 'Присідання');
    await addExercise(page, 'Розтяжка', { onlyDay: other });

    await expect(page.getByRole('img', { name: 'Виконано 0 з 3' })).toBeVisible();
    await expect(page.locator('#slot-morning')).toBeVisible();
    await expect(page.locator('#slot-evening')).toBeVisible();
    await expect(page.getByRole('button', { name: /Не сьогодні: 1/ })).toBeVisible();

    const morning = page.locator('#slot-morning + ul .ex-card').first();
    await morning.locator('.done-btn').click();
    await expect(morning.getByText('Як пройшло? Обери, щоб зарахувати')).toBeVisible();
    await morning.getByRole('button', { name: 'скасувати' }).click();
    await expect(page.getByRole('img', { name: 'Виконано 0 з 3' })).toBeVisible();

    await morning.locator('.done-btn').click();
    await morning.getByRole('button', { name: 'Легко' }).click();
    await expect(page.getByRole('img', { name: 'Виконано 1 з 3' })).toBeVisible();
    await expect(page.locator('#slot-morning')).toHaveCount(0);

    await page.getByRole('button', { name: /Виконано: 1/ }).click();
    const row = page.locator('.done-row').first();
    await row.getByRole('button', { name: 'Боляче' }).click();
    await expect(row.locator('.muted')).toContainText('Боляче');

    await page.getByRole('link', { name: 'Головна' }).click();
    await expect(page.locator('.today-card')).toContainText('1 з 3');
    await page.locator('.today-card').click();
    await page.waitForURL('**/exercises');

    await page.getByRole('button', { name: /Виконано: 1/ }).click();
    await page
      .locator('.done-row')
      .first()
      .getByRole('button', { name: /Скасувати/ })
      .click();
    await expect(page.getByRole('img', { name: 'Виконано 0 з 3' })).toBeVisible();

    for (const slot of ['morning', 'evening', 'any']) {
      const c = page.locator(`#slot-${slot} + ul .ex-card`).first();
      await c.locator('.done-btn').click();
      await c.getByRole('button', { name: 'Нормально' }).click();
      await expect(page.locator(`#slot-${slot}`)).toHaveCount(0);
    }
    await expect(page.getByText('Усі вправи на сьогодні зроблено')).toBeVisible();
    await page.reload();
    await expect(page.getByRole('img', { name: 'Виконано 3 з 3' })).toBeVisible();
  });
});
