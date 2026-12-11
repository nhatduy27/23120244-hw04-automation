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

test.describe('FR-10: Order State Machine (Run by: 23120244)', () => {
  for (const tc of testData.testCases) {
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
        await expect(page).toHaveURL(/\/profile$/);
        await expect(userOrders.getStatusBadge(orderId)).toHaveText(tc.expected.label);
        await expect(userOrders.getStatusBadge(orderId)).toHaveClass(
          new RegExp(tc.expected.badgeClass)
        );
        await expect(userOrders.getCancelButton(orderId)).toBeVisible();

        await adminOrders.gotoWithAdminToken(admin.token);
        await expect(adminOrders.getStatusBadge(orderId)).toHaveText(tc.expected.label);
        await expect(adminOrders.getStatusBadge(orderId)).toHaveClass(
          new RegExp(tc.expected.badgeClass)
        );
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
          await expect(adminOrders.getStatusBadge(orderId)).toHaveClass(
            new RegExp(step.expectedClass)
          );
        }
        await expect(adminOrders.getAllActionButtons(orderId)).toHaveCount(
          tc.expected.finalAdminButtonsCount
        );

        await userOrders.gotoWithToken(userAccount.token);
        await expect(userOrders.getStatusBadge(orderId)).toHaveText(
          testData.statusMetadata.delivered.label
        );
        await expect(userOrders.getCancelButton(orderId)).toBeHidden();
        return;
      }

      if (tc.executionMode === 'ui_user_cancel') {
        await userOrders.gotoWithToken(userAccount.token);
        const msg = await userOrders.cancelOrder(orderId);
        expect(msg).toBe(tc.expected.alertMessage);
        await expect(userOrders.getStatusBadge(orderId)).toHaveText(tc.expected.finalLabel);
        await expect(userOrders.getStatusBadge(orderId)).toHaveClass(
          new RegExp(tc.expected.finalBadgeClass)
        );
        await expect(userOrders.getCancelButton(orderId)).toBeHidden();

        await adminOrders.gotoWithAdminToken(admin.token);
        await expect(adminOrders.getStatusBadge(orderId)).toHaveText(tc.expected.finalLabel);
        return;
      }

      if (tc.executionMode === 'ui_admin_cancel') {
        await adminOrders.gotoWithAdminToken(admin.token);
        await adminOrders.clickAction(orderId, 'Hủy');
        await expect(adminOrders.getStatusBadge(orderId)).toHaveText(tc.expected.finalLabel);

        await userOrders.gotoWithToken(userAccount.token);
        await expect(userOrders.getStatusBadge(orderId)).toHaveText(tc.expected.userSeesLabel);
        await expect(userOrders.getCancelButton(orderId)).toBeHidden();
        return;
      }

      if (tc.executionMode === 'ui_and_api_user_cancel_shipping') {
        await userOrders.gotoWithToken(userAccount.token);
        await expect
          .soft(userOrders.getCancelButton(orderId), 'User UI should hide cancel button on shipping order')
          .toBeHidden();

        const res = await cancelOrderByUser(request, userAccount.token, orderId);
        expect
          .soft(res.status, 'PUT /api/orders/:id/cancel must reject shipping order')
          .toBe(tc.expected.apiCancelStatus);

        const after = await getOrderById(request, orderId);
        expect(after.body.status).toBe(tc.expected.statusMustRemain);
        return;
      }

      if (tc.executionMode === 'ui_and_api_canceled_to_delivered') {
        await adminOrders.gotoWithAdminToken(admin.token);
        await expect
          .soft(
            adminOrders.getActionButton(orderId, 'Đánh dấu Đã giao'),
            'Admin UI must not expose transition out of final canceled state'
          )
          .toHaveCount(tc.expected.adminDeliverButtonCount);

        const res = await updateOrderStatusByAdmin(request, admin.token, orderId, 'delivered');
        expect
          .soft(res.status, 'PUT /api/admin/orders/:id/status must reject canceled -> delivered')
          .toBe(tc.expected.apiTransitionStatus);

        const after = await getOrderById(request, orderId);
        expect(after.body.status).toBe(tc.expected.statusMustRemain);
        return;
      }

      if (tc.executionMode === 'api_and_ui_final_delivered') {
        await adminOrders.gotoWithAdminToken(admin.token);
        await expect(adminOrders.getAllActionButtons(orderId)).toHaveCount(
          tc.expected.adminButtonsCount
        );
        await userOrders.gotoWithToken(userAccount.token);
        await expect(userOrders.getCancelButton(orderId)).toBeHidden();

        for (const target of tc.invalidTargets) {
          const res = await updateOrderStatusByAdmin(request, admin.token, orderId, target);
          expect(res.status).toBe(tc.expected.apiErrorStatus);
        }
        const cancelRes = await cancelOrderByUser(request, userAccount.token, orderId);
        expect(cancelRes.status).toBe(tc.expected.apiErrorStatus);

        const after = await getOrderById(request, orderId);
        expect(after.body.status).toBe(tc.expected.statusMustRemain);
        return;
      }

      if (tc.executionMode === 'api_final_canceled_others') {
        for (const target of tc.invalidTargets) {
          const res = await updateOrderStatusByAdmin(request, admin.token, orderId, target);
          expect(res.status).toBe(tc.expected.apiErrorStatus);
        }
        const cancelRes = await cancelOrderByUser(request, userAccount.token, orderId);
        expect(cancelRes.status).toBe(tc.expected.apiCancelStatus);

        const after = await getOrderById(request, orderId);
        expect(after.body.status).toBe(tc.expected.statusMustRemain);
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
          expect(res.body.error).toContain(tc.expected.errorContains);
          const check = await getOrderById(request, testOrderId);
          expect(check.body.status).toBe(t.from);
        }
        return;
      }

      if (tc.executionMode === 'api_edge_inputs') {
        const badStatusRes = await updateOrderStatusByAdmin(
          request,
          admin.token,
          orderId,
          tc.invalidStatusValue
        );
        expect(badStatusRes.status).toBe(tc.expected.invalidStatusCode);

        const missingRes = await updateOrderStatusByAdmin(
          request,
          admin.token,
          tc.nonExistentOrderId,
          'confirmed'
        );
        expect(missingRes.status).toBe(tc.expected.notFoundStatusCode);
        expect(missingRes.body.error).toBe(tc.expected.notFoundError);
        return;
      }

      if (tc.executionMode === 'api_access_control') {
        const otherUser = await createIsolatedUser(request, 'fr10_other');
        const crossCancel = await cancelOrderByUser(request, otherUser.token, orderId);
        expect(crossCancel.status).toBe(tc.expected.crossUserCancelStatus);

        const nonAdminRes = await updateOrderStatusByAdmin(
          request,
          userAccount.token,
          orderId,
          'confirmed'
        );
        expect
          .soft(nonAdminRes.status, 'Regular user must be blocked from PUT /api/admin/orders/:id/status (SEC-03)')
          .toBe(tc.expected.nonAdminUpdateStatus);

        const after = await getOrderById(request, orderId);
        expect(after.body.status).toBe(tc.expected.statusMustRemain);
      }
    });
  }
});
