import { test, expect } from './fixtures/auth';

test.describe('Public search flow', () => {
  test('homepage loads with Vietnamese content', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Tìm cơ sở y tế gần bạn tại Vĩnh Long' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Tìm kiếm/i }).first()).toBeVisible();
  });

  test('search page renders form', async ({ page }) => {
    await page.goto('/search');
    await expect(page.getByRole('heading', { name: 'Tìm kiếm cơ sở y tế' })).toBeVisible();
    await expect(page.getByLabel('Từ khóa')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tìm kiếm' })).toBeVisible();
  });

  test('map page loads', async ({ page }) => {
    await page.goto('/map');
    await expect(page.getByPlaceholder('Tìm trên bản đồ...')).toBeVisible();
    await expect(page.locator('.leaflet-container')).toBeVisible();
  });

  test('navigation links work', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Tìm kiếm/i }).first().click();
    await expect(page).toHaveURL(/\/search/);
    await page.getByRole('link', { name: /Bản đồ/i }).first().click();
    await expect(page).toHaveURL(/\/map/);
  });
});
