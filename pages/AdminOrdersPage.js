const { ADMIN_BASE_URL } = require('../utils/constants');

class AdminOrdersPage {
  constructor(page) {
    this.page = page;
    this.ordersNavTab = page.locator('li', { hasText: 'Đơn hàng' });
    this.ordersHeading = page.getByRole('heading', { name: 'Quản lý Đơn hàng' });
  }

  async gotoWithAdminToken(adminToken) {
    await this.page.goto(ADMIN_BASE_URL);
    await this.page.evaluate((jwt) => {
      localStorage.setItem('adminToken', jwt);
    }, adminToken);
    await this.page.reload();
    await this.ordersNavTab.click();
    await this.ordersHeading.waitFor({ state: 'visible' });
  }

  getOrderRow(orderId) {
    // Initial AI draft: substring match `#${orderId}`
    return this.page.locator('tbody tr', { hasText: `#${orderId}` });
  }

  getStatusBadge(orderId) {
    return this.getOrderRow(orderId).locator('td').nth(4).locator('span');
  }

  getActionButton(orderId, label) {
    return this.getOrderRow(orderId).getByRole('button', { name: label });
  }

  getAllActionButtons(orderId) {
    return this.getOrderRow(orderId).locator('td').nth(5).locator('button');
  }

  async clickAction(orderId, label) {
    await this.getActionButton(orderId, label).click();
    await this.page.waitForTimeout(400);
  }
}

module.exports = { AdminOrdersPage };
