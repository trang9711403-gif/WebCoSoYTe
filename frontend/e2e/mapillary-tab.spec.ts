import { test, expect } from './fixtures/auth';

test.describe('Facility Mapillary tab', () => {
  test('public facility detail shows Mapillary tab', async ({ page }) => {
    const listRes = await page.request.get('/api/v1/public/facilities?limit=1');
    expect(listRes.ok()).toBeTruthy();
    const listJson = await listRes.json();
    const slug = listJson.data?.items?.[0]?.slug as string | undefined;
    test.skip(!slug, 'No approved facility in seed data');

    await page.goto(`/co-so/${slug}`);
    await page.getByRole('button', { name: 'Mapillary' }).click();
    await expect(
      page.getByText(/Mapillary|Đang tìm|Không có ảnh|Chưa cấu hình|Cách cơ sở/i).first(),
    ).toBeVisible({ timeout: 15000 });
  });
});
