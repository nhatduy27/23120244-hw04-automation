const { test, expect } = require('@playwright/test');
const testData = require('../data/fr04-profile.json');
const { ProfilePage } = require('../pages/ProfilePage');
const { createIsolatedUser, loginUser, getMyProfile } = require('../utils/apiHelper');
const { DEFAULT_USER } = require('../utils/constants');

const initialCases = testData.testCases.slice(0, 12);

test.describe('FR-04: Personal Profile Management (Initial AI Draft)', () => {
  for (const tc of initialCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      const profilePage = new ProfilePage(page);
      let userAccount;

      if (tc.userStrategy === 'default_user') {
        const loginRes = await loginUser(request, DEFAULT_USER.email, DEFAULT_USER.password);
        userAccount = { ...DEFAULT_USER, token: loginRes.body.token, id: loginRes.body.user.id };
      } else {
        userAccount = await createIsolatedUser(request, 'fr04');
      }

      await profilePage.gotoWithToken(userAccount.token);
      await expect(profilePage.heading).toBeVisible();

      if (tc.executionMode === 'ui_view') {
        await expect(profilePage.emailInput).toBeDisabled();
        await expect(profilePage.emailInput).toHaveValue(userAccount.email);
        await expect(profilePage.submitButton).toBeEnabled();
        return;
      }

      if (tc.executionMode === 'ui_email_immutable') {
        await expect(profilePage.emailInput).toBeDisabled();
        const profile = await getMyProfile(request, userAccount.token);
        expect(profile.body.email).toBe(userAccount.email);
        return;
      }

      if (tc.executionMode === 'ui_empty_name') {
        await expect(profilePage.nameInput).toHaveAttribute('required', '');
        await profilePage.updateProfile(tc.input);
        const isMissing = await profilePage.nameInput.evaluate((el) => el.validity.valueMissing);
        expect(isMissing).toBe(tc.expected.valueMissing);
        return;
      }

      const alertMsg = await profilePage.updateProfile(tc.input);

      if (tc.expected.shouldSucceed) {
        expect(alertMsg).toBe(tc.expected.alertMessage);
      } else {
        expect(alertMsg).not.toBe('Cập nhật thành công!');
      }
    });
  }
});
