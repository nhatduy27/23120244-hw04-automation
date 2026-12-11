const { test, expect } = require('@playwright/test');
const testData = require('../data/frXX-feature.json');
const { uniqueSuffix, loginAdmin } = require('../utils/apiHelper');

test.describe('FR-XX: Feature Name (Run by: 23120244)', () => {
  for (const tc of testData.testCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      const admin = await loginAdmin(request);
      const uniqueTag = uniqueSuffix();
      const createdIds = [];

      try {
        // 1. Arrange preconditions via API or navigate with adminToken/userToken
        // 2. Act through Page Object methods (pre-attach waitForEvent('dialog') before clicks)
        // 3. Assert spec across UI & API using >= 3 distinct assertion patterns
        //    (visibility/count, text/value/class, URL, dialog message, API status/body)
        expect(admin.token).toBeTruthy();
        expect(uniqueTag).toBeTruthy();
      } finally {
        // 4. Cleanup created test records via API so 3 browser runs stay isolated
        for (const id of createdIds) {
          void id;
        }
      }
    });
  }
});
