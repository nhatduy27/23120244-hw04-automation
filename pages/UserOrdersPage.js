const { WEB_BASE_URL } = require('../utils/constants');

class UserOrdersPage {
  constructor(page) {
    this.page = page;
    this.ordersHeading = page.getByRole('heading', { name: 'Lịch sử đơn hàng' });
  }

  async gotoWithToken(token) {
    await this.page.goto(WEB_BASE_URL);
    await this.page.evaluate((jwt) => {
      localStorage.setItem('token', jwt);
    }, token);
    await this.page.goto(`${WEB_BASE_URL}/profile`);
    await this.ordersHeading.waitFor({ state: 'visible' });
  }

  getOrderRow(orderId) {
    // Initial AI draft: substring match `#${orderId}` (can collide when order #1 and #10 both exist)
    return this.page.locator('tbody tr', { hasText: `#${orderId}` });
  }

  getStatusBadge(orderId) {
    return this.getOrderRow(orderId).locator('td').nth(3).locator('span');
  }

  getCancelButton(orderId) {
    return this.getOrderRow(orderId).getByRole('button', { name: 'Hủy đơn' });
  }

  async cancelOrder(orderId) {
    let dialogMsg = null;
    this.page.once('dialog', async (dialog) => {
      dialogMsg = dialog.message();
      await dialog.accept();
    });
    await this.getCancelButton(orderId).click();
    await this.page.waitForTimeout(400);
    return dialogMsg;
  }
}

module.exports = { UserOrdersPage };
