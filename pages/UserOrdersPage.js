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
    const ordersLoaded = this.page.waitForResponse(
      (res) => res.url().includes('/api/orders/my-orders') && res.status() === 200
    );
    await this.page.goto(`${WEB_BASE_URL}/profile`);
    await ordersLoaded;
    await this.ordersHeading.waitFor({ state: 'visible' });
  }

  getOrderRow(orderId) {
    const exactIdPattern = new RegExp(`^#${orderId}$`);
    return this.page.locator('tbody tr').filter({
      has: this.page.locator('td').first().filter({ hasText: exactIdPattern }),
    });
  }

  getStatusBadge(orderId) {
    return this.getOrderRow(orderId).locator('td').nth(3).locator('span');
  }

  getCancelButton(orderId) {
    return this.getOrderRow(orderId).getByRole('button', { name: 'Hủy đơn', exact: true });
  }

  async cancelOrder(orderId) {
    const dialogPromise = this.page
      .waitForEvent('dialog', { timeout: 5000 })
      .then(async (dialog) => {
        const message = dialog.message();
        await dialog.accept();
        return message;
      });
    const cancelResPromise = this.page.waitForResponse(
      (res) =>
        res.url().includes(`/api/orders/${orderId}/cancel`) &&
        res.request().method() === 'PUT'
    );
    const refreshResPromise = this.page.waitForResponse(
      (res) => res.url().includes('/api/orders/my-orders') && res.status() === 200
    );

    await this.getCancelButton(orderId).click();
    const [dialogMsg] = await Promise.all([
      dialogPromise,
      cancelResPromise,
      refreshResPromise,
    ]);
    return dialogMsg;
  }
}

module.exports = { UserOrdersPage };
