const { test, expect } = require('@playwright/test');
const testData = require('../data/fr04-profile.json');
const { ProfilePage } = require('../pages/ProfilePage');
const {
  createIsolatedUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
} = require('../utils/apiHelper');
const { API_BASE_URL, DEFAULT_USER } = require('../utils/constants');

test.describe('FR-04: Personal Profile Management (Run by: 23120244)', () => {
  for (const tc of testData.testCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      const profilePage = new ProfilePage(page);

      if (tc.executionMode === 'unauthenticated') {
        await profilePage.gotoGuest();
        await expect(profilePage.loginPrompt).toBeVisible();
        await expect(profilePage.submitButton).toBeHidden();

        const getRes = await request.get(`${API_BASE_URL}/api/users/me`);
        expect(getRes.status()).toBe(tc.expected.apiGetStatus);

        const putRes = await request.put(`${API_BASE_URL}/api/users/me`, {
          data: { name: 'Guest', phone: '0912345678', shipping_address: 'HN' },
        });
        expect(putRes.status()).toBe(tc.expected.apiPutStatus);
        return;
      }

      let userAccount;
      let originalDefaultProfile = null;

      if (tc.userStrategy === 'default_user') {
        const loginRes = await loginUser(request, DEFAULT_USER.email, DEFAULT_USER.password);
        expect(loginRes.status).toBe(200);
        userAccount = { ...DEFAULT_USER, token: loginRes.body.token, id: loginRes.body.user.id };
        const before = await getMyProfile(request, userAccount.token);
        originalDefaultProfile = before.body;
      } else {
        userAccount = await createIsolatedUser(request, 'fr04');
      }

      try {
        if (tc.executionMode === 'api_role_escalation') {
          const updateRes = await updateMyProfile(request, userAccount.token, tc.input);
          expect([200, 400, 403]).toContain(updateRes.status);

          const afterProfile = await getMyProfile(request, userAccount.token);
          expect(afterProfile.status).toBe(200);
          expect(afterProfile.body.role).toBe(tc.expected.expectedRole);

          const relogin = await loginUser(request, userAccount.email, userAccount.password);
          expect(relogin.status).toBe(200);
          expect(relogin.body.user.role).toBe(tc.expected.expectedRole);
          return;
        }

        if (tc.executionMode === 'ui_xss_name') {
          const updateRes = await updateMyProfile(request, userAccount.token, tc.input);
          expect(updateRes.status).toBe(200);

          await profilePage.gotoWithToken(userAccount.token);
          await expect(profilePage.headerGreeting).toBeVisible();

          const injectedImgCount = await profilePage.headerGreeting.locator('img').count();
          const xssExecuted = await page.evaluate(() => Boolean(window.__fr04XssTriggered));
          expect(injectedImgCount).toBe(tc.expected.injectedImgCount);
          expect(xssExecuted).toBe(tc.expected.xssExecuted);
          return;
        }

        await profilePage.gotoWithToken(userAccount.token);
        await expect(profilePage.heading).toBeVisible();

        if (tc.executionMode === 'ui_view') {
          await expect(profilePage.emailInput).toBeDisabled();
          await expect(profilePage.emailInput).toHaveValue(userAccount.email);
          await expect(profilePage.nameInput).toHaveValue(userAccount.name);
          await expect(profilePage.submitButton).toBeEnabled();
          return;
        }

        if (tc.executionMode === 'ui_email_immutable') {
          await expect(profilePage.emailInput).toBeDisabled();
          await expect(profilePage.emailInput).toHaveValue(userAccount.email);
          const apiProfile = await getMyProfile(request, userAccount.token);
          expect(apiProfile.status).toBe(200);
          expect(apiProfile.body.email).toBe(userAccount.email);
          expect(apiProfile.body.email).not.toBe(tc.input.attemptedEmail);
          return;
        }

        if (tc.executionMode === 'ui_empty_name') {
          await expect(profilePage.nameInput).toHaveAttribute('required', '');
          const { dialogTriggered } = await profilePage.updateProfile(tc.input, {
            expectDialog: false,
          });
          const isMissing = await profilePage.nameInput.evaluate((el) => el.validity.valueMissing);
          expect(isMissing).toBe(tc.expected.valueMissing);
          expect(dialogTriggered).toBe(tc.expected.dialogTriggered);

          const after = await getMyProfile(request, userAccount.token);
          expect(after.body.name).toBe(userAccount.name);
          return;
        }

        const { dialogMessage } = await profilePage.updateProfile(tc.input, {
          expectDialog: true,
        });

        if (tc.expected.shouldSucceed) {
          expect(dialogMessage).toBe(tc.expected.alertMessage);

          await page.reload();
          await expect(profilePage.heading).toBeVisible();
          await expect(profilePage.nameInput).toHaveValue(tc.input.name);
          await expect(profilePage.phoneInput).toHaveValue(tc.input.phone);
          await expect(profilePage.addressInput).toHaveValue(tc.input.shipping_address);

          const after = await getMyProfile(request, userAccount.token);
          expect(after.status).toBe(200);
          expect(after.body.name).toBe(tc.input.name);
          expect(after.body.phone).toBe(tc.input.phone);
          expect(after.body.shipping_address).toBe(tc.input.shipping_address);
        } else {
          if (tc.expected.alertContains) {
            expect(dialogMessage).toContain(tc.expected.alertContains);
          } else {
            expect(dialogMessage).not.toBe('Cập nhật thành công!');
          }

          const after = await getMyProfile(request, userAccount.token);
          expect(after.status).toBe(200);
          expect(after.body.name).toBe(userAccount.name);
          expect(after.body.phone || '').toBe('');
        }
      } finally {
        if (originalDefaultProfile) {
          await updateMyProfile(request, userAccount.token, {
            name: originalDefaultProfile.name || DEFAULT_USER.name,
            phone: originalDefaultProfile.phone || '',
            shipping_address: originalDefaultProfile.shipping_address || '',
          });
        }
      }
    });
  }
});
