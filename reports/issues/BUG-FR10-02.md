# [BUG-FR10-02] Admin UI and API allow transitioning from final state canceled to delivered

- **Feature:** FR-10 (Order State Machine)
- **Severity:** High
- **Test Cases:** `FR10-TC08`
- **Source Location:** `eshop-sut/frontend-admin/src/App.jsx:862`, `eshop-sut/backend/server.js:550`

## Steps to Reproduce
1. Move an order to `canceled` (Final State).
2. Open Admin `Đơn hàng` tab or call `PUT /api/admin/orders/:id/status` with `{"status":"delivered"}`.

## Expected Result
- No transition buttons shown for `canceled` orders; API returns HTTP `400` and keeps `canceled`.

## Actual Result
- UI renders `"Đánh dấu Đã giao"` button; API returns HTTP `200` and updates status to `delivered`.

## Screenshot
![BUG-FR10-02](../assets/bugs/BUG-FR10-02.png)
