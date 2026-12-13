# [BUG-FR17-03] Coupon admin APIs missing admin role check (FR-12 / SEC-03)

- **Feature:** FR-17 / FR-12 / SEC-03
- **Severity:** Critical
- **Test Cases:** `FR17-TC14`
- **Source Location:** `eshop-sut/backend/server.js:356, 457, 483`

## Steps to Reproduce
1. Login as a regular user (`role = "user"`).
2. Call `GET /api/coupons`, `POST /api/admin/coupons`, and `DELETE /api/admin/coupons/:id` with the user JWT.

## Expected Result
- All 3 endpoints return HTTP `403 Forbidden`.

## Actual Result
- All 3 endpoints return HTTP `200 OK` to a non-admin user.

## Screenshot
![BUG-FR17-03](../assets/bugs/BUG-FR17-03.png)
