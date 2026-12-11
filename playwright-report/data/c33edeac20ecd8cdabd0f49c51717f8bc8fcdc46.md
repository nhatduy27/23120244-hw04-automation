# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr04-profile.spec.js >> FR-04: Personal Profile Management (Run by: 23120244) >> FR04-TC02: Update full profile with valid 10-digit phone starting with 0
- Location: tests\fr04-profile.spec.js:14:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Cập nhật thành công!"
Received: "Số điện thoại không hợp lệ. Vui lòng nhập đúng 9-10 chữ số."
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - link "EShop" [ref=f1e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=f1e6]:
      - link "Giỏ hàng" [ref=f1e7] [cursor=pointer]:
        - /url: /cart
      - generic [ref=f1e8]:
        - link "Chào, User 1796971972486_25228_2_5347" [ref=f1e9] [cursor=pointer]:
          - /url: ""
        - button "Thoát" [ref=f1e10] [cursor=pointer]
  - main [ref=f1e11]:
    - generic [ref=f1e12]:
      - generic [ref=f1e13]:
        - heading "Hồ sơ của bạn" [level=2] [ref=f1e14]
        - generic [ref=f1e15]:
          - generic [ref=f1e16]:
            - generic [ref=f1e17]: Email (Không đổi)
            - textbox [disabled] [ref=f1e18]: fr04_1796971972486_25228_2_5347@eshop.com
          - generic [ref=f1e19]:
            - generic [ref=f1e20]: Họ Tên
            - textbox [required] [ref=f1e21]: Nguyễn Văn An
          - generic [ref=f1e22]:
            - generic [ref=f1e23]: Số điện thoại
            - 'textbox "VD: 0912345678" [ref=f1e24]': "0912345678"
          - generic [ref=f1e25]:
            - generic [ref=f1e26]: Địa chỉ giao hàng
            - textbox "Nhập địa chỉ của bạn" [ref=f1e27]: 123 Lê Lợi, Quận 1, TP.HCM
          - button "Cập nhật" [active] [ref=f1e28] [cursor=pointer]
      - generic [ref=f1e29]:
        - heading "Lịch sử đơn hàng" [level=2] [ref=f1e30]
        - paragraph [ref=f1e31]: Bạn chưa có đơn hàng nào.
  - contentinfo [ref=f1e32]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  14  |     test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
  15  |       const profilePage = new ProfilePage(page);
  16  | 
  17  |       if (tc.executionMode === 'unauthenticated') {
  18  |         await profilePage.gotoGuest();
  19  |         await expect(profilePage.loginPrompt).toBeVisible();
  20  |         await expect(profilePage.submitButton).toBeHidden();
  21  | 
  22  |         const getRes = await request.get(`${API_BASE_URL}/api/users/me`);
  23  |         expect(getRes.status()).toBe(tc.expected.apiGetStatus);
  24  | 
  25  |         const putRes = await request.put(`${API_BASE_URL}/api/users/me`, {
  26  |           data: { name: 'Guest', phone: '0912345678', shipping_address: 'HN' },
  27  |         });
  28  |         expect(putRes.status()).toBe(tc.expected.apiPutStatus);
  29  |         return;
  30  |       }
  31  | 
  32  |       let userAccount;
  33  |       let originalDefaultProfile = null;
  34  | 
  35  |       if (tc.userStrategy === 'default_user') {
  36  |         const loginRes = await loginUser(request, DEFAULT_USER.email, DEFAULT_USER.password);
  37  |         expect(loginRes.status).toBe(200);
  38  |         userAccount = { ...DEFAULT_USER, token: loginRes.body.token, id: loginRes.body.user.id };
  39  |         const before = await getMyProfile(request, userAccount.token);
  40  |         originalDefaultProfile = before.body;
  41  |       } else {
  42  |         userAccount = await createIsolatedUser(request, 'fr04');
  43  |       }
  44  | 
  45  |       try {
  46  |         if (tc.executionMode === 'api_role_escalation') {
  47  |           const updateRes = await updateMyProfile(request, userAccount.token, tc.input);
  48  |           expect([200, 400, 403]).toContain(updateRes.status);
  49  | 
  50  |           const afterProfile = await getMyProfile(request, userAccount.token);
  51  |           expect(afterProfile.status).toBe(200);
  52  |           expect(afterProfile.body.role).toBe(tc.expected.expectedRole);
  53  | 
  54  |           const relogin = await loginUser(request, userAccount.email, userAccount.password);
  55  |           expect(relogin.status).toBe(200);
  56  |           expect(relogin.body.user.role).toBe(tc.expected.expectedRole);
  57  |           return;
  58  |         }
  59  | 
  60  |         if (tc.executionMode === 'ui_xss_name') {
  61  |           const updateRes = await updateMyProfile(request, userAccount.token, tc.input);
  62  |           expect(updateRes.status).toBe(200);
  63  | 
  64  |           await profilePage.gotoWithToken(userAccount.token);
  65  |           await expect(profilePage.headerGreeting).toBeVisible();
  66  | 
  67  |           const injectedImgCount = await profilePage.headerGreeting.locator('img').count();
  68  |           const xssExecuted = await page.evaluate(() => Boolean(window.__fr04XssTriggered));
  69  |           expect(injectedImgCount).toBe(tc.expected.injectedImgCount);
  70  |           expect(xssExecuted).toBe(tc.expected.xssExecuted);
  71  |           return;
  72  |         }
  73  | 
  74  |         await profilePage.gotoWithToken(userAccount.token);
  75  |         await expect(profilePage.heading).toBeVisible();
  76  | 
  77  |         if (tc.executionMode === 'ui_view') {
  78  |           await expect(profilePage.emailInput).toBeDisabled();
  79  |           await expect(profilePage.emailInput).toHaveValue(userAccount.email);
  80  |           await expect(profilePage.nameInput).toHaveValue(userAccount.name);
  81  |           await expect(profilePage.submitButton).toBeEnabled();
  82  |           return;
  83  |         }
  84  | 
  85  |         if (tc.executionMode === 'ui_email_immutable') {
  86  |           await expect(profilePage.emailInput).toBeDisabled();
  87  |           await expect(profilePage.emailInput).toHaveValue(userAccount.email);
  88  |           const apiProfile = await getMyProfile(request, userAccount.token);
  89  |           expect(apiProfile.status).toBe(200);
  90  |           expect(apiProfile.body.email).toBe(userAccount.email);
  91  |           expect(apiProfile.body.email).not.toBe(tc.input.attemptedEmail);
  92  |           return;
  93  |         }
  94  | 
  95  |         if (tc.executionMode === 'ui_empty_name') {
  96  |           await expect(profilePage.nameInput).toHaveAttribute('required', '');
  97  |           const { dialogTriggered } = await profilePage.updateProfile(tc.input, {
  98  |             expectDialog: false,
  99  |           });
  100 |           const isMissing = await profilePage.nameInput.evaluate((el) => el.validity.valueMissing);
  101 |           expect(isMissing).toBe(tc.expected.valueMissing);
  102 |           expect(dialogTriggered).toBe(tc.expected.dialogTriggered);
  103 | 
  104 |           const after = await getMyProfile(request, userAccount.token);
  105 |           expect(after.body.name).toBe(userAccount.name);
  106 |           return;
  107 |         }
  108 | 
  109 |         const { dialogMessage } = await profilePage.updateProfile(tc.input, {
  110 |           expectDialog: true,
  111 |         });
  112 | 
  113 |         if (tc.expected.shouldSucceed) {
> 114 |           expect(dialogMessage).toBe(tc.expected.alertMessage);
      |                                 ^ Error: expect(received).toBe(expected) // Object.is equality
  115 | 
  116 |           await page.reload();
  117 |           await expect(profilePage.heading).toBeVisible();
  118 |           await expect(profilePage.nameInput).toHaveValue(tc.input.name);
  119 |           await expect(profilePage.phoneInput).toHaveValue(tc.input.phone);
  120 |           await expect(profilePage.addressInput).toHaveValue(tc.input.shipping_address);
  121 | 
  122 |           const after = await getMyProfile(request, userAccount.token);
  123 |           expect(after.status).toBe(200);
  124 |           expect(after.body.name).toBe(tc.input.name);
  125 |           expect(after.body.phone).toBe(tc.input.phone);
  126 |           expect(after.body.shipping_address).toBe(tc.input.shipping_address);
  127 |         } else {
  128 |           if (tc.expected.alertContains) {
  129 |             expect(dialogMessage).toContain(tc.expected.alertContains);
  130 |           } else {
  131 |             expect(dialogMessage).not.toBe('Cập nhật thành công!');
  132 |           }
  133 | 
  134 |           const after = await getMyProfile(request, userAccount.token);
  135 |           expect(after.status).toBe(200);
  136 |           expect(after.body.name).toBe(userAccount.name);
  137 |           expect(after.body.phone || '').toBe('');
  138 |         }
  139 |       } finally {
  140 |         if (originalDefaultProfile) {
  141 |           await updateMyProfile(request, userAccount.token, {
  142 |             name: originalDefaultProfile.name || DEFAULT_USER.name,
  143 |             phone: originalDefaultProfile.phone || '',
  144 |             shipping_address: originalDefaultProfile.shipping_address || '',
  145 |           });
  146 |         }
  147 |       }
  148 |     });
  149 |   }
  150 | });
  151 | 
```