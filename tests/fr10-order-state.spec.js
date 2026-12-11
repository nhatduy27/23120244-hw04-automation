const { test, expect } = require('@playwright/test');
const testData = require('../data/fr10-order-state.json');
const { UserOrdersPage } = require('../pages/UserOrdersPage');
const { AdminOrdersPage } = require('../pages/AdminOrdersPage');
const {
  createIsolatedUser,
  loginAdmin,
  createOrder,
  getOrderById,
  cancelOrderByUser,
  updateOrderStatusByAdmin,
  advanceOrderToState,
} = require('../utils/apiHelper');

const initialCases = testData.testCases.slice(0, 12);

test.describe('FR-10: Order State Machine (Initial AI Draft)', () => {
  for (const tc of initialCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      const userAccount = await createIsolatedUser(request, 'fr10');
      const admin = await loginAdmin(request);
      const orderId = await createOrder(request, userAccount.token, tc.orderInput);

      if (tc.initialStatus && tc.initialStatus !== 'pending') {
        await advanceOrderToState(request, admin.token, orderId, tc.initialStatus);
      }

      const userOrders = new UserOrdersPage(page);
      const adminOrders = new AdminOrdersPage(page);

      if (tc.executionMode === 'ui_initial_state') {
        await userOrders.gotoWithToken(userAccount.token);
        await expect(userOrders.getStatusBadge(orderId)).toHaveText(tc.expected.label);
        await expect(userOrders.getCancelButton(orderId)).toBeVisible();

        await adminOrders.gotoWithAdminToken(admin.token);
        await expect(adminOrders.getStatusBadge(orderId)).toHaveText(tc.expected.label);
        for (const action of tc.expected.adminActions) {
          await expect(adminOrders.getActionButton(orderId, action)).toBeVisible();
        }
        return;
      }

      if (tc.executionMode === 'ui_full_happy_path') {
        await adminOrders.gotoWithAdminToken(admin.token);
        for (const step of tc.steps) {
          await adminOrders.clickAction(orderId, step.action);
          await expect(adminOrders.getStatusBadge(orderId)).toHaveText(step.expectedLabel);
        }
        await expect(adminOrders.getAllActionButtons(orderId)).toHaveCount(
          tc.expected.finalAdminButtonsCount
        );
        return;
      }

      if (tc.executionMode === 'ui_user_cancel') {
        await userOrders.gotoWithToken(userAccount.token);
        const msg = await userOrders.cancelOrder(orderId);
        expect(msg).toBe(tc.expected.alertMessage);
        await expect(userOrders.getStatusBadge(orderId)).toHaveText(tc.expected.finalLabel);
        return;
      }

      if (tc.executionMode === 'ui_admin_cancel') {
        await adminOrders.gotoWithAdminToken(admin.token);
        await adminOrders.clickAction(orderId, 'Hủy');
        await expect(adminOrders.getStatusBadge(orderId)).toHaveText(tc.expected.finalLabel);
        return;
      }

      if (tc.executionMode === 'ui_and_api_user_cancel_shipping') {
        await userOrders.gotoWithToken(userAccount.token);
        await expect(userOrders.getCancelButton(orderId)).toBeHidden();
        const res = await cancelOrderByUser(request, userAccount.token, orderId);
        expect(res.status).toBe(tc.expected.apiCancelStatus);
        return;
      }

      if (tc.executionMode === 'ui_and_api_canceled_to_delivered') {
        await adminOrders.gotoWithAdminToken(admin.token);
        await expect(adminOrders.getActionButton(orderId, 'Đánh dấu Đã giao')).toHaveCount(
          tc.expected.adminDeliverButtonCount
        );
        const res = await updateOrderStatusByAdmin(request, admin.token, orderId, 'delivered');
        expect(res.status).toBe(tc.expected.apiTransitionStatus);
        return;
      }

      if (tc.executionMode === 'api_and_ui_final_delivered') {
        await adminOrders.gotoWithAdminToken(admin.token);
        await expect(adminOrders.getAllActionButtons(orderId)).toHaveCount(
          tc.expected.adminButtonsCount
        );
        for (const target of tc.invalidTargets) {
          const res = await updateOrderStatusByAdmin(request, admin.token, orderId, target);
          expect(res.status).toBe(tc.expected.apiErrorStatus);
        }
        const cancelRes = await cancelOrderByUser(request, userAccount.token, orderId);
        expect(cancelRes.status).toBe(tc.expected.apiErrorStatus);
        return;
      }

      if (tc.executionMode === 'api_final_canceled_others') {
        for (const target of tc.invalidTargets) {
          const res = await updateOrderStatusByAdmin(request, admin.token, orderId, target);
          expect(res.status).toBe(tc.expected.apiErrorStatus);
        }
        const cancelRes = await cancelOrderByUser(request, userAccount.token, orderId);
        expect(cancelRes.status).toBe(tc.expected.apiCancelStatus);
        return;
      }

      if (tc.executionMode === 'api_skip_transitions' || tc.executionMode === 'api_backward_transitions') {
        for (const t of tc.transitions) {
          const testOrderId = await createOrder(request, userAccount.token, tc.orderInput);
          if (t.from !== 'pending') {
            await advanceOrderToState(request, admin.token, testOrderId, t.from);
          }
          const res = await updateOrderStatusByAdmin(request, admin.token, testOrderId, t.to);
          expect(res.status).toBe(tc.expected.apiErrorStatus);
          const check = await getOrderById(request, testOrderId);
          expect(check.body.status).toBe(t.from);
        }
      }
    });
  }
});
