const { ADMIN_BASE_URL } = require('../utils/constants');

class AdminCouponsPage {
  constructor(page) {
    this.page = page;
    this.couponsNavTab = page.locator('li', { hasText: 'Mã Giảm Giá' });
    this.couponsHeading = page.getByRole('heading', { name: 'Quản lý Mã Giảm Giá' });
    this.form = page.locator('form').filter({
      has: page.getByRole('heading', { name: 'Tạo mã giảm giá mới' }),
    });
    this.codeInput = this.form.getByPlaceholder('Mã coupon (VD: SAVE10)');
    this.typeSelect = this.form.locator('select');
    this.minOrderInput = this.form.getByPlaceholder('Đơn tối thiểu (₫)');
    this.expiredAtInput = this.form.getByPlaceholder('Ngày hết hạn');
    this.maxUsesInput = this.form.getByPlaceholder('Số lần dùng tối đa/người');
    this.submitButton = this.form.getByRole('button', { name: 'Tạo mã', exact: true });
    this.table = page.locator('table');
    this.tableHeaders = this.table.locator('thead th');
  }

  getDiscountValueInput(type) {
    const placeholder = type === 'fixed' ? 'Số tiền (VD: 50000)' : 'Giá trị % (VD: 10)';
    return this.form.getByPlaceholder(placeholder);
  }

  async gotoWithAdminToken(adminToken) {
    await this.page.goto(ADMIN_BASE_URL);
    await this.page.evaluate((jwt) => {
      localStorage.setItem('adminToken', jwt);
    }, adminToken);

    const couponsLoaded = this.page.waitForResponse(
      (res) => res.url().includes('/api/coupons') && res.status() === 200
    );
    await this.page.reload();
    await couponsLoaded;
    await this.couponsNavTab.click();
    await this.couponsHeading.waitFor({ state: 'visible' });
  }

  async fillCouponForm({ code, type, discount_value, min_order_amount, expired_at, max_uses_per_user }) {
    if (code !== undefined) {
      await this.codeInput.fill(String(code));
    }
    if (type !== undefined) {
      await this.typeSelect.selectOption(type);
    }
    if (discount_value !== undefined) {
      await this.getDiscountValueInput(type || 'percent').fill(String(discount_value));
    }
    if (min_order_amount !== undefined) {
      await this.minOrderInput.fill(String(min_order_amount));
    }
    if (expired_at !== undefined) {
      await this.expiredAtInput.fill(String(expired_at));
    }
    if (max_uses_per_user !== undefined) {
      await this.maxUsesInput.fill(String(max_uses_per_user));
    }
  }

  async submitExpectingResponse() {
    const dialogPromise = this.page
      .waitForEvent('dialog', { timeout: 5000 })
      .then(async (dialog) => {
        const msg = dialog.message();
        await dialog.accept();
        return msg;
      })
      .catch(() => null);

    const postPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/admin/coupons') && res.request().method() === 'POST'
    );

    const [postRes] = await Promise.all([postPromise, this.submitButton.click()]);
    let postBody = null;
    try {
      postBody = await postRes.json();
    } catch {
      postBody = null;
    }

    if (postRes.status() === 200) {
      await this.page.waitForResponse(
        (res) => res.url().includes('/api/coupons') && res.status() === 200
      );
    }

    const dialogMessage = await dialogPromise;
    return { status: postRes.status(), body: postBody, dialogMessage };
  }

  getCouponRow(code) {
    const escaped = String(code).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactCodePattern = new RegExp(`^${escaped}$`);
    return this.table.locator('tbody tr').filter({
      has: this.page.locator('td').first().filter({ hasText: exactCodePattern }),
    });
  }

  getDeleteButton(code) {
    return this.getCouponRow(code).getByRole('button', { name: 'Xóa', exact: true });
  }

  async deleteCouponByCode(code) {
    const dialogPromise = this.page
      .waitForEvent('dialog', { timeout: 5000 })
      .then(async (dialog) => {
        const msg = dialog.message();
        await dialog.accept();
        return msg;
      })
      .catch(() => null);

    const deletePromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/admin/coupons/') && res.request().method() === 'DELETE'
    );
    const refreshPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/coupons') && res.status() === 200
    );

    const [deleteRes] = await Promise.all([
      deletePromise,
      refreshPromise,
      this.getDeleteButton(code).click(),
    ]);
    const dialogMessage = await dialogPromise;
    return { status: deleteRes.status(), dialogMessage };
  }
}

module.exports = { AdminCouponsPage };
