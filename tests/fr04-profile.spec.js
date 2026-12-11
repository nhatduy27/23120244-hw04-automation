const { test, expect } = require('@playwright/test');
const testData = require('../data/fr04-profile.json');
const { ProfilePage } = require('../pages/ProfilePage');
const {
  createIsolatedUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
} = require('../utils/apiHelper');
const { DEFAULT_USER } = require('../utils/constants');

const coreCases = testData.testCases.slice(0, 12);

test.describe('FR-04: Personal Profile Management', () => {
  for (const tc of coreCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      const profilePage = new ProfilePage(page);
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

          // Reload UI and verify persistence from backend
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
