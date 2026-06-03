import { test, expect } from './fixtures/auth';

test.describe('Full demo workflow', () => {
  test('login page and auth redirect', async ({ page, loginAs }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();

    await loginAs('admin@webcosoyte.vn', 'Password123!');
    await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });
    await expect(page.getByText('Tổng quan hệ thống')).toBeVisible();
  });

  test('protected route redirects to login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });

  test('public to login flow', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Đăng nhập/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel('Email')).toBeVisible();
  });

  test('staff login redirects to staff dashboard', async ({ page, loginAs }) => {
    await loginAs('staff@webcosoyte.vn', 'Password123!');
    await expect(page).toHaveURL(/\/staff/, { timeout: 10000 });
  });
});
