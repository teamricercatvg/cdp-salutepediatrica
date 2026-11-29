import { expect, test } from '@playwright/test';

test('La pagina provvisoria è raggiungibile', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Salute pediatrica');
});
