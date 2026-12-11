const { WEB_BASE_URL } = require('../utils/constants');

class ProfilePage {
  constructor(page) {
    this.page = page;
    // Initial AI-generated locators based on label text and element type
    this.heading = page.getByRole('heading', { name: 'Hồ sơ của bạn' });
    this.emailInput = page.getByLabel('Email (Không đổi)');
    this.nameInput = page.getByLabel('Họ Tên');
    this.phoneInput = page.getByLabel('Số điện thoại');
    this.addressInput = page.getByLabel('Địa chỉ giao hàng');
    this.submitButton = page.getByRole('button', { name: 'Cập nhật' });
    this.loginPrompt = page.getByText('Vui lòng đăng nhập');
  }

  async gotoWithToken(token) {
    await this.page.goto(WEB_BASE_URL);
    await this.page.evaluate((jwt) => {
      localStorage.setItem('token', jwt);
    }, token);
    await this.page.goto(`${WEB_BASE_URL}/profile`);
  }

  async gotoGuest() {
    await this.page.goto(`${WEB_BASE_URL}/profile`);
  }

  async updateProfile({ name, phone, shipping_address }) {
    let dialogMessage = null;
    this.page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    });

    if (name !== undefined) await this.nameInput.fill(name);
    if (phone !== undefined) await this.phoneInput.fill(phone);
    if (shipping_address !== undefined) await this.addressInput.fill(shipping_address);

    await this.submitButton.click();
    await this.page.waitForTimeout(300);
    return dialogMessage;
  }
}

module.exports = { ProfilePage };
