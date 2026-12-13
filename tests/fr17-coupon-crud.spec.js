const { test, expect } = require('@playwright/test');
const testData = require('../data/fr17-coupon-crud.json');
const { AdminCouponsPage } = require('../pages/AdminCouponsPage');
const {
  uniqueSuffix,
  loginAdmin,
  createIsolatedUser,
  getCoupons,
  createCoupon,
  deleteCoupon,
} = require('../utils/apiHelper');

function buildUniqueCode(prefix) {
  const shortTag = uniqueSuffix().replace(/[^a-zA-Z0-9]/g, '').slice(-8);
  return `${prefix}${shortTag}`;
}

test.describe('FR-17: Coupon Management CRUD (Run by: 23120244)', () => {
  for (const tc of testData.testCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      const admin = await loginAdmin(request);
      const createdIds = [];

      try {
        if (tc.executionMode === 'ui_create_and_verify') {
          const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);

          await couponsPage.fillCouponForm({ ...tc.input, code });
          const result = await couponsPage.submitExpectingResponse();
          if (result.body?.id) createdIds.push(result.body.id);

          expect(result.status).toBe(tc.expected.httpStatus);
          const row = couponsPage.getCouponRow(code);
          await expect(row).toHaveCount(1);
          await expect(row.locator('td').nth(0)).toHaveText(code);
          await expect(row.locator('td').nth(1)).toHaveText(tc.expected.displayType);
          if (tc.expected.displayValue) {
            await expect(row.locator('td').nth(2)).toHaveText(tc.expected.displayValue);
          } else {
            await expect(row.locator('td').nth(2)).toContainText('₫');
          }
          await expect(row.locator('td').nth(5)).toHaveText(tc.expected.displayUses);

          const listRes = await getCoupons(request, admin.token);
          expect(listRes.status).toBe(200);
          const saved = listRes.body.find((c) => c.code === code);
          expect(saved).toBeTruthy();
          expect(saved.discount_value).toBe(tc.input.discount_value);
          expect(saved.min_order_amount).toBe(tc.input.min_order_amount);
          expect(saved.max_uses_per_user).toBe(tc.input.max_uses_per_user);
        }

        if (tc.executionMode === 'ui_view_seeded') {
          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);

          await expect(page).toHaveURL(/127\.0\.0\.1:5174|localhost:5174/);
          await expect(couponsPage.couponsHeading).toHaveText(tc.expected.heading);
          await expect(couponsPage.tableHeaders).toHaveCount(tc.expected.columnCount);

          for (const seededCode of tc.input.expectedCodes) {
            await expect(couponsPage.getCouponRow(seededCode)).toHaveCount(1);
          }

          const expiredCell = couponsPage
            .getCouponRow(tc.input.expiredCode)
            .locator('td')
            .nth(4)
            .locator('span');
          await expect(expiredCell).toHaveText(tc.expected.expiredBadgeText);
          await expect(expiredCell).toHaveClass(/text-red-500/);
        }

        if (tc.executionMode === 'ui_delete_coupon') {
          const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
          const createRes = await createCoupon(request, admin.token, {
            ...tc.input,
            code,
          });
          expect(createRes.status).toBe(200);
          createdIds.push(createRes.body.id);

          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);
          await expect(couponsPage.getCouponRow(code)).toHaveCount(1);

          const delResult = await couponsPage.deleteCouponByCode(code);
          expect(delResult.status).toBe(tc.expected.httpStatus);
          await expect(couponsPage.getCouponRow(code)).toHaveCount(0);

          const listRes = await getCoupons(request, admin.token);
          expect(listRes.body.find((c) => c.code === code)).toBeUndefined();
          createdIds.length = 0;
        }

        if (tc.executionMode === 'ui_empty_required') {
          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);

          await couponsPage.fillCouponForm(tc.input);
          let postTriggered = false;
          page.on('request', (req) => {
            if (req.url().includes('/api/admin/coupons') && req.method() === 'POST') {
              postTriggered = true;
            }
          });

          await expect(couponsPage.codeInput).toHaveAttribute('required', '');
          await couponsPage.submitButton.click();
          const isValueMissing = await couponsPage.codeInput.evaluate(
            (el) => el.validity.valueMissing
          );
          expect(isValueMissing).toBe(tc.expected.valueMissing);
          expect(postTriggered).toBe(tc.expected.apiCalled);
        }

        if (tc.executionMode === 'ui_duplicate_code') {
          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);

          await couponsPage.fillCouponForm(tc.input);
          const result = await couponsPage.submitExpectingResponse();
          expect.soft(result.dialogMessage).toContain(tc.expected.alertContains);
          expect.soft(tc.expected.allowedStatuses).toContain(result.status);
        }

        if (tc.executionMode === 'ui_validation_error') {
          const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);

          await couponsPage.fillCouponForm({ ...tc.input, code });
          const result = await couponsPage.submitExpectingResponse();
          if (result.body?.id) createdIds.push(result.body.id);

          expect.soft(result.status).toBe(tc.expected.httpStatus);
          const listRes = await getCoupons(request, admin.token);
          const persisted = listRes.body.find((c) => c.code === code);
          expect.soft(Boolean(persisted)).toBe(tc.expected.persistedInDb);
        }

        if (tc.executionMode === 'api_validation_error') {
          const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
          const res = await createCoupon(request, admin.token, {
            ...tc.input,
            code,
          });
          if (res.body?.id) createdIds.push(res.body.id);

          expect.soft(res.status).toBe(tc.expected.httpStatus);
          const listRes = await getCoupons(request, admin.token);
          const persisted = listRes.body.find((c) => c.code === code);
          expect.soft(Boolean(persisted)).toBe(tc.expected.persistedInDb);
        }

        if (tc.executionMode === 'ui_uppercase_code') {
          const rawCode = buildUniqueCode(tc.input.codePrefix).toLowerCase();
          const expectedCode = rawCode.toUpperCase();
          const couponsPage = new AdminCouponsPage(page);
          await couponsPage.gotoWithAdminToken(admin.token);

          await couponsPage.fillCouponForm({ ...tc.input, code: rawCode });
          await expect(couponsPage.codeInput).toHaveValue(expectedCode);

          const result = await couponsPage.submitExpectingResponse();
          if (result.body?.id) createdIds.push(result.body.id);

          expect(result.status).toBe(tc.expected.httpStatus);
          await expect(couponsPage.getCouponRow(expectedCode)).toHaveCount(1);

          const listRes = await getCoupons(request, admin.token);
          expect(listRes.body.find((c) => c.code === expectedCode)).toBeTruthy();
        }

        if (tc.executionMode === 'api_unauthenticated') {
          const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
          const getRes = await getCoupons(request, null);
          const postRes = await createCoupon(request, null, { ...tc.input, code });
          const delRes = await deleteCoupon(request, null, tc.input.deleteId);

          expect.soft(getRes.status).toBe(tc.expected.getStatus);
          expect.soft(postRes.status).toBe(tc.expected.postStatus);
          expect.soft(delRes.status).toBe(tc.expected.deleteStatus);
        }

        if (tc.executionMode === 'api_access_control') {
          const regularUser = await createIsolatedUser(request, 'fr17_user');
          const seedCode = buildUniqueCode(`${tc.input.codePrefix}A`).toUpperCase();
          const adminSeed = await createCoupon(request, admin.token, {
            ...tc.input,
            code: seedCode,
          });
          if (adminSeed.body?.id) createdIds.push(adminSeed.body.id);

          const getRes = await getCoupons(request, regularUser.token);
          const attemptCode = buildUniqueCode(`${tc.input.codePrefix}B`).toUpperCase();
          const postRes = await createCoupon(request, regularUser.token, {
            ...tc.input,
            code: attemptCode,
          });
          if (postRes.body?.id) createdIds.push(postRes.body.id);
          const delRes = await deleteCoupon(request, regularUser.token, adminSeed.body.id);

          expect.soft(getRes.status).toBe(tc.expected.getStatus);
          expect.soft(postRes.status).toBe(tc.expected.postStatus);
          expect.soft(delRes.status).toBe(tc.expected.deleteStatus);
        }

        if (tc.executionMode === 'api_delete_nonexistent') {
          const delRes = await deleteCoupon(request, admin.token, tc.input.couponId);
          expect.soft(delRes.status).toBe(tc.expected.httpStatus);
        }
      } finally {
        for (const id of createdIds) {
          await deleteCoupon(request, admin.token, id);
        }
      }
    });
  }
});
