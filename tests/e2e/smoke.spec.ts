import { test, expect } from '@playwright/test';

test.describe('Navbat24 Smoke Tests', () => {
  test('landing page loads', async ({ page }) => {
    await page.goto('/uz');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('navbatlarni');
  });

  test('locale switching works', async ({ page }) => {
    await page.goto('/uz');
    await page.goto('/ru');
    await expect(page.locator('h1')).toContainText('очереди');
    await page.goto('/en');
    await expect(page.locator('h1')).toContainText('queues');
  });

  test('dashboard loads', async ({ page }) => {
    await page.goto('/uz/dashboard');
    await expect(page.getByText('Bosh sahifa')).toBeVisible();
  });

  test('calendar loads', async ({ page }) => {
    await page.goto('/uz/calendar');
    await expect(page.getByText('Kalendar')).toBeVisible();
    await expect(page.getByText('Kun')).toBeVisible();
    await expect(page.getByText('Hafta')).toBeVisible();
    await expect(page.getByText('Oy')).toBeVisible();
  });

  test('queue kiosk loads', async ({ page }) => {
    await page.goto('/uz/queue/kiosk');
    await expect(page.getByText('Navbat olish')).toBeVisible();
  });

  test('qr studio loads', async ({ page }) => {
    await page.goto('/uz/qr-studio');
    await expect(page.getByText('QR Studio')).toBeVisible();
  });

  test('theme toggle works', async ({ page }) => {
    await page.goto('/uz');
    const html = page.locator('html');
    const initial = await html.getAttribute('class');
    await page.locator('button[aria-label="Dark"]').click();
    await page.waitForTimeout(300);
    const after = await html.getAttribute('class');
    expect(after).toContain('dark');
  });
});
