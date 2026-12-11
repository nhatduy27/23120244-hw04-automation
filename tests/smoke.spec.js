const { test, expect } = require('@playwright/test');
const { API_BASE_URL, WEB_BASE_URL, ADMIN_BASE_URL } = require('../utils/constants');

test.describe('Smoke Test - EShop SUT (Run by: 23120244)', () => {
  test('SMK-01: Backend API, Web Storefront, and Web Admin are reachable', async ({ page, request }) => {
    const apiRes = await request.get(`${API_BASE_URL}/api/products`);
    expect(apiRes.status()).toBe(200);
    const products = await apiRes.json();
    expect(Array.isArray(products)).toBeTruthy();
    expect(products.length).toBeGreaterThan(0);

    await page.goto(WEB_BASE_URL);
    await expect(page.locator('header')).toContainText('EShop');
    await expect(page.getByRole('heading', { name: 'Danh sách sản phẩm' })).toBeVisible();

    await page.goto(ADMIN_BASE_URL);
    await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
  });
});
