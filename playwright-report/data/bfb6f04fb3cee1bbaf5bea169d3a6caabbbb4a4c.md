# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr17-coupon-crud.spec.js >> FR-17: Coupon Management CRUD (Run by: 23120244) >> FR17-TC09: Reject coupon with negative min_order_amount (-50000)
- Location: tests\fr17-coupon-crud.spec.js:20:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 200
```

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e4]:
    - heading "EShop Admin" [level=1] [ref=f1e5]
    - list [ref=f1e6]:
      - listitem [ref=f1e7] [cursor=pointer]: Dashboard
      - listitem [ref=f1e8] [cursor=pointer]: Danh mục
      - listitem [ref=f1e9] [cursor=pointer]: Sản phẩm
      - listitem [ref=f1e10] [cursor=pointer]: Mã Giảm Giá
      - listitem [ref=f1e11] [cursor=pointer]: Đơn hàng
      - listitem [ref=f1e12] [cursor=pointer]: Người dùng
      - listitem [ref=f1e13] [cursor=pointer]: Đăng xuất
  - generic [ref=f1e15]:
    - heading "Quản lý Mã Giảm Giá" [level=2] [ref=f1e16]
    - generic [ref=f1e17]:
      - heading "Tạo mã giảm giá mới" [level=3] [ref=f1e18]
      - generic [ref=f1e19]:
        - 'textbox "Mã coupon (VD: SAVE10)" [required] [ref=f1e20]'
        - combobox [ref=f1e21]:
          - option "Phần trăm (%)" [selected]
          - option "Số tiền cố định (₫)"
        - 'spinbutton "Giá trị % (VD: 10)" [required] [ref=f1e22]'
        - spinbutton "Đơn tối thiểu (₫)" [ref=f1e23]: "0"
        - textbox [required] [ref=f1e24]:
          - /placeholder: Ngày hết hạn
        - spinbutton "Số lần dùng tối đa/người" [ref=f1e25]: "1"
      - button "Tạo mã" [active] [ref=f1e26] [cursor=pointer]
    - table [ref=f1e27]:
      - rowgroup [ref=f1e28]:
        - row [ref=f1e29]:
          - columnheader "Mã" [ref=f1e30]
          - columnheader "Loại" [ref=f1e31]
          - columnheader "Giá trị" [ref=f1e32]
          - columnheader "Đơn tối thiểu" [ref=f1e33]
          - columnheader "Hết hạn" [ref=f1e34]
          - columnheader "Giới hạn/người" [ref=f1e35]
          - columnheader "Hành động" [ref=f1e36]
      - rowgroup [ref=f1e37]:
        - row [ref=f1e38]:
          - cell "SAVE10" [ref=f1e39]
          - cell "Phần trăm" [ref=f1e40]
          - cell "10%" [ref=f1e41]
          - cell "300,000 ₫" [ref=f1e42]
          - cell "2099-12-31" [ref=f1e43]
          - cell "1 lần" [ref=f1e44]
          - cell [ref=f1e45]:
            - button "Xóa" [ref=f1e46] [cursor=pointer]
        - row [ref=f1e47]:
          - cell "BIGBUY" [ref=f1e48]
          - cell "Cố định" [ref=f1e49]
          - cell "50,000 ₫" [ref=f1e50]
          - cell "500,000 ₫" [ref=f1e51]
          - cell "2099-12-31" [ref=f1e52]
          - cell "1 lần" [ref=f1e53]
          - cell [ref=f1e54]:
            - button "Xóa" [ref=f1e55] [cursor=pointer]
        - row [ref=f1e56]:
          - cell "VIP100" [ref=f1e57]
          - cell "Cố định" [ref=f1e58]
          - cell "100,000 ₫" [ref=f1e59]
          - cell "300,000 ₫" [ref=f1e60]
          - cell "2099-12-31" [ref=f1e61]
          - cell "2 lần" [ref=f1e62]
          - cell [ref=f1e63]:
            - button "Xóa" [ref=f1e64] [cursor=pointer]
        - row [ref=f1e65]:
          - cell "EXPIRED" [ref=f1e66]
          - cell "Phần trăm" [ref=f1e67]
          - cell "20%" [ref=f1e68]
          - cell "100,000 ₫" [ref=f1e69]
          - cell "Hết hạn" [ref=f1e70]
          - cell "1 lần" [ref=f1e71]
          - cell [ref=f1e72]:
            - button "Xóa" [ref=f1e73] [cursor=pointer]
        - row [ref=f1e74]:
          - cell "NEGM64411371" [ref=f1e75]
          - cell "Cố định" [ref=f1e76]
          - cell "10,000 ₫" [ref=f1e77]
          - cell "-50,000 ₫" [ref=f1e78]
          - cell "2099-12-31" [ref=f1e79]
          - cell "1 lần" [ref=f1e80]
          - cell [ref=f1e81]:
            - button "Xóa" [ref=f1e82] [cursor=pointer]
```

# Test source

```ts
  41  |           } else {
  42  |             await expect(row.locator('td').nth(2)).toContainText('₫');
  43  |           }
  44  |           await expect(row.locator('td').nth(5)).toHaveText(tc.expected.displayUses);
  45  | 
  46  |           const listRes = await getCoupons(request, admin.token);
  47  |           expect(listRes.status).toBe(200);
  48  |           const saved = listRes.body.find((c) => c.code === code);
  49  |           expect(saved).toBeTruthy();
  50  |           expect(saved.discount_value).toBe(tc.input.discount_value);
  51  |           expect(saved.min_order_amount).toBe(tc.input.min_order_amount);
  52  |           expect(saved.max_uses_per_user).toBe(tc.input.max_uses_per_user);
  53  |         }
  54  | 
  55  |         if (tc.executionMode === 'ui_view_seeded') {
  56  |           const couponsPage = new AdminCouponsPage(page);
  57  |           await couponsPage.gotoWithAdminToken(admin.token);
  58  | 
  59  |           await expect(page).toHaveURL(/127\.0\.0\.1:5174|localhost:5174/);
  60  |           await expect(couponsPage.couponsHeading).toHaveText(tc.expected.heading);
  61  |           await expect(couponsPage.tableHeaders).toHaveCount(tc.expected.columnCount);
  62  | 
  63  |           for (const seededCode of tc.input.expectedCodes) {
  64  |             await expect(couponsPage.getCouponRow(seededCode)).toHaveCount(1);
  65  |           }
  66  | 
  67  |           const expiredCell = couponsPage
  68  |             .getCouponRow(tc.input.expiredCode)
  69  |             .locator('td')
  70  |             .nth(4)
  71  |             .locator('span');
  72  |           await expect(expiredCell).toHaveText(tc.expected.expiredBadgeText);
  73  |           await expect(expiredCell).toHaveClass(/text-red-500/);
  74  |         }
  75  | 
  76  |         if (tc.executionMode === 'ui_delete_coupon') {
  77  |           const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
  78  |           const createRes = await createCoupon(request, admin.token, {
  79  |             ...tc.input,
  80  |             code,
  81  |           });
  82  |           expect(createRes.status).toBe(200);
  83  |           createdIds.push(createRes.body.id);
  84  | 
  85  |           const couponsPage = new AdminCouponsPage(page);
  86  |           await couponsPage.gotoWithAdminToken(admin.token);
  87  |           await expect(couponsPage.getCouponRow(code)).toHaveCount(1);
  88  | 
  89  |           const delResult = await couponsPage.deleteCouponByCode(code);
  90  |           expect(delResult.status).toBe(tc.expected.httpStatus);
  91  |           await expect(couponsPage.getCouponRow(code)).toHaveCount(0);
  92  | 
  93  |           const listRes = await getCoupons(request, admin.token);
  94  |           expect(listRes.body.find((c) => c.code === code)).toBeUndefined();
  95  |           createdIds.length = 0;
  96  |         }
  97  | 
  98  |         if (tc.executionMode === 'ui_empty_required') {
  99  |           const couponsPage = new AdminCouponsPage(page);
  100 |           await couponsPage.gotoWithAdminToken(admin.token);
  101 | 
  102 |           await couponsPage.fillCouponForm(tc.input);
  103 |           let postTriggered = false;
  104 |           page.on('request', (req) => {
  105 |             if (req.url().includes('/api/admin/coupons') && req.method() === 'POST') {
  106 |               postTriggered = true;
  107 |             }
  108 |           });
  109 | 
  110 |           await expect(couponsPage.codeInput).toHaveAttribute('required', '');
  111 |           await couponsPage.submitButton.click();
  112 |           const isValueMissing = await couponsPage.codeInput.evaluate(
  113 |             (el) => el.validity.valueMissing
  114 |           );
  115 |           expect(isValueMissing).toBe(tc.expected.valueMissing);
  116 |           expect(postTriggered).toBe(tc.expected.apiCalled);
  117 |         }
  118 | 
  119 |         if (tc.executionMode === 'ui_duplicate_code') {
  120 |           const couponsPage = new AdminCouponsPage(page);
  121 |           await couponsPage.gotoWithAdminToken(admin.token);
  122 | 
  123 |           await couponsPage.fillCouponForm(tc.input);
  124 |           const result = await couponsPage.submitExpectingResponse();
  125 |           expect.soft(result.dialogMessage).toContain(tc.expected.alertContains);
  126 |           expect.soft(tc.expected.allowedStatuses).toContain(result.status);
  127 |         }
  128 | 
  129 |         if (tc.executionMode === 'ui_validation_error') {
  130 |           const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
  131 |           const couponsPage = new AdminCouponsPage(page);
  132 |           await couponsPage.gotoWithAdminToken(admin.token);
  133 | 
  134 |           await couponsPage.fillCouponForm({ ...tc.input, code });
  135 |           const result = await couponsPage.submitExpectingResponse();
  136 |           if (result.body?.id) createdIds.push(result.body.id);
  137 | 
  138 |           expect.soft(result.status).toBe(tc.expected.httpStatus);
  139 |           const listRes = await getCoupons(request, admin.token);
  140 |           const persisted = listRes.body.find((c) => c.code === code);
> 141 |           expect.soft(Boolean(persisted)).toBe(tc.expected.persistedInDb);
      |                                           ^ Error: expect(received).toBe(expected) // Object.is equality
  142 |         }
  143 | 
  144 |         if (tc.executionMode === 'api_validation_error') {
  145 |           const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
  146 |           const res = await createCoupon(request, admin.token, {
  147 |             ...tc.input,
  148 |             code,
  149 |           });
  150 |           if (res.body?.id) createdIds.push(res.body.id);
  151 | 
  152 |           expect.soft(res.status).toBe(tc.expected.httpStatus);
  153 |           const listRes = await getCoupons(request, admin.token);
  154 |           const persisted = listRes.body.find((c) => c.code === code);
  155 |           expect.soft(Boolean(persisted)).toBe(tc.expected.persistedInDb);
  156 |         }
  157 | 
  158 |         if (tc.executionMode === 'ui_uppercase_code') {
  159 |           const rawCode = buildUniqueCode(tc.input.codePrefix).toLowerCase();
  160 |           const expectedCode = rawCode.toUpperCase();
  161 |           const couponsPage = new AdminCouponsPage(page);
  162 |           await couponsPage.gotoWithAdminToken(admin.token);
  163 | 
  164 |           await couponsPage.fillCouponForm({ ...tc.input, code: rawCode });
  165 |           await expect(couponsPage.codeInput).toHaveValue(expectedCode);
  166 | 
  167 |           const result = await couponsPage.submitExpectingResponse();
  168 |           if (result.body?.id) createdIds.push(result.body.id);
  169 | 
  170 |           expect(result.status).toBe(tc.expected.httpStatus);
  171 |           await expect(couponsPage.getCouponRow(expectedCode)).toHaveCount(1);
  172 | 
  173 |           const listRes = await getCoupons(request, admin.token);
  174 |           expect(listRes.body.find((c) => c.code === expectedCode)).toBeTruthy();
  175 |         }
  176 | 
  177 |         if (tc.executionMode === 'api_unauthenticated') {
  178 |           const code = buildUniqueCode(tc.input.codePrefix).toUpperCase();
  179 |           const getRes = await getCoupons(request, null);
  180 |           const postRes = await createCoupon(request, null, { ...tc.input, code });
  181 |           const delRes = await deleteCoupon(request, null, tc.input.deleteId);
  182 | 
  183 |           expect.soft(getRes.status).toBe(tc.expected.getStatus);
  184 |           expect.soft(postRes.status).toBe(tc.expected.postStatus);
  185 |           expect.soft(delRes.status).toBe(tc.expected.deleteStatus);
  186 |         }
  187 | 
  188 |         if (tc.executionMode === 'api_access_control') {
  189 |           const regularUser = await createIsolatedUser(request, 'fr17_user');
  190 |           const seedCode = buildUniqueCode(`${tc.input.codePrefix}A`).toUpperCase();
  191 |           const adminSeed = await createCoupon(request, admin.token, {
  192 |             ...tc.input,
  193 |             code: seedCode,
  194 |           });
  195 |           if (adminSeed.body?.id) createdIds.push(adminSeed.body.id);
  196 | 
  197 |           const getRes = await getCoupons(request, regularUser.token);
  198 |           const attemptCode = buildUniqueCode(`${tc.input.codePrefix}B`).toUpperCase();
  199 |           const postRes = await createCoupon(request, regularUser.token, {
  200 |             ...tc.input,
  201 |             code: attemptCode,
  202 |           });
  203 |           if (postRes.body?.id) createdIds.push(postRes.body.id);
  204 |           const delRes = await deleteCoupon(request, regularUser.token, adminSeed.body.id);
  205 | 
  206 |           expect.soft(getRes.status).toBe(tc.expected.getStatus);
  207 |           expect.soft(postRes.status).toBe(tc.expected.postStatus);
  208 |           expect.soft(delRes.status).toBe(tc.expected.deleteStatus);
  209 |         }
  210 | 
  211 |         if (tc.executionMode === 'api_delete_nonexistent') {
  212 |           const delRes = await deleteCoupon(request, admin.token, tc.input.couponId);
  213 |           expect.soft(delRes.status).toBe(tc.expected.httpStatus);
  214 |         }
  215 |       } finally {
  216 |         for (const id of createdIds) {
  217 |           await deleteCoupon(request, admin.token, id);
  218 |         }
  219 |       }
  220 |     });
  221 |   }
  222 | });
  223 | 
```