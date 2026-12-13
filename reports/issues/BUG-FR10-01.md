# [BUG-FR10-01] User can cancel an order while status is shipping

- **Feature:** FR-10 (Order State Machine)
- **Severity:** High
- **Test Cases:** `FR10-TC07`
- **Source Location:** `eshop-sut/frontend-web/src/pages/Profile.jsx:200`, `eshop-sut/backend/server.js:329`

## Steps to Reproduce
1. Create an order and advance it to `shipping` via Admin.
2. Open user `/profile` and call `PUT /api/orders/:id/cancel`.

## Expected Result
- Cancel button is hidden for `shipping` orders; API returns HTTP `400` and keeps status `shipping`.

## Actual Result
- UI displays `Hủy đơn` button; API returns HTTP `200` and changes status to `canceled`.

## Screenshot
![BUG-FR10-01](../assets/bugs/BUG-FR10-01.png)
