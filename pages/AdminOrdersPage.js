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
    const ordersLoaded = this.page.waitForResponse(
      (res) => res.url().includes('/api/admin/orders') && res.status() === 200
    );
    await this.page.reload();
    await ordersLoaded;
    await this.ordersNavTab.click();
    await this.ordersHeading.waitFor({ state: 'visible' });
  }

  getOrderRow(orderId) {
    const exactIdPattern = new RegExp(`^#${orderId}$`);
    return this.page.locator('tbody tr').filter({
      has: this.page.locator('td').first().filter({ hasText: exactIdPattern }),
    });
  }

  getStatusBadge(orderId) {
    return this.getOrderRow(orderId).locator('td').nth(4).locator('span');
  }

  getActionButton(orderId, label) {
    return this.getOrderRow(orderId).getByRole('button', { name: label, exact: true });
  }

  getAllActionButtons(orderId) {
    return this.getOrderRow(orderId).locator('td').nth(5).locator('button');
  }

  async clickAction(orderId, label) {
    const updatePromise = this.page.waitForResponse(
      (res) =>
        res.url().includes(`/api/admin/orders/${orderId}/status`) &&
        res.request().method() === 'PUT'
    );
    const refreshPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/admin/orders') && res.status() === 200
    );

    await this.getActionButton(orderId, label).click();
    await Promise.all([updatePromise, refreshPromise]);
  }
}

module.exports = { AdminOrdersPage };
