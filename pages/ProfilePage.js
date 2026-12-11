const { WEB_BASE_URL } = require('../utils/constants');

class ProfilePage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Hồ sơ của bạn' });
    this.form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Cập nhật' }) });
    // Labels in Profile.jsx lack `for`/`id` attributes, so scope inputs via their wrapper div or placeholder
    this.emailInput = this.form.locator('div').filter({ hasText: 'Email (Không đổi)' }).locator('input');
    this.nameInput = this.form.locator('div').filter({ hasText: 'Họ Tên' }).locator('input');
    this.phoneInput = this.form.getByPlaceholder('VD: 0912345678');
    this.addressInput = this.form.getByPlaceholder('Nhập địa chỉ của bạn');
    this.submitButton = this.form.getByRole('button', { name: 'Cập nhật' });
    this.loginPrompt = page.getByText('Vui lòng đăng nhập');
    this.headerGreeting = page.locator('header a[href="/profile"]');
  }

  async gotoWithToken(token) {
    await this.page.goto(WEB_BASE_URL);
    await this.page.evaluate((jwt) => {
      localStorage.setItem('token', jwt);
    }, token);
    await this.page.goto(`${WEB_BASE_URL}/profile`);
    await this.heading.waitFor({ state: 'visible' });
  }

  async gotoGuest() {
    await this.page.goto(WEB_BASE_URL);
    await this.page.evaluate(() => {
      localStorage.removeItem('token');
    });
    await this.page.goto(`${WEB_BASE_URL}/profile`);
  }

  async updateProfile({ name, phone, shipping_address }, { expectDialog = true } = {}) {
    if (name !== undefined) await this.nameInput.fill(name);
    if (phone !== undefined) await this.phoneInput.fill(phone);
    if (shipping_address !== undefined) await this.addressInput.fill(shipping_address);

    if (!expectDialog) {
      let dialogTriggered = false;
      const handler = async (dialog) => {
        dialogTriggered = true;
        await dialog.dismiss();
      };
      this.page.on('dialog', handler);
      await this.submitButton.click();
      await this.page.waitForLoadState('domcontentloaded');
      this.page.off('dialog', handler);
      return { dialogMessage: null, dialogTriggered };
    }

    const dialogPromise = this.page
      .waitForEvent('dialog', { timeout: 5000 })
      .then(async (dialog) => {
        const message = dialog.message();
        await dialog.accept();
        return message;
      });
    await this.submitButton.click();
    const dialogMessage = await dialogPromise;
    return { dialogMessage, dialogTriggered: true };
  }
}

module.exports = { ProfilePage };
