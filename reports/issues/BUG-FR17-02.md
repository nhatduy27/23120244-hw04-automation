# [BUG-FR17-02] Coupon creation accepts invalid boundary values (0, negative discount/min order, 0 max uses)

- **Feature:** FR-17 (Coupon Management CRUD)
- **Severity:** High
- **Test Cases:** `FR17-TC07`, `FR17-TC08`, `FR17-TC09`, `FR17-TC10`
- **Source Location:** `eshop-sut/backend/server.js:457-481`, `eshop-sut/frontend-admin/src/App.jsx:659-675`

## Steps to Reproduce
1. Submit coupons with `discount_value = 0` or `-10`.
2. Submit coupon with `min_order_amount = -50000`.
3. Send `POST /api/admin/coupons` with `max_uses_per_user = 0`.

## Expected Result
- Reject invalid inputs (`discount_value > 0`, `min_order_amount >= 0`, `max_uses_per_user >= 1`) with HTTP `400`.

## Actual Result
- Backend and UI return HTTP `200` and persist invalid coupon records in SQLite.

## Screenshot
![BUG-FR17-02](../assets/bugs/BUG-FR17-02.png)
