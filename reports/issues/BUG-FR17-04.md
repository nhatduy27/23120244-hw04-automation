# [BUG-FR17-04] DELETE /api/admin/coupons/999999 returns HTTP 200 instead of 404

- **Feature:** FR-17 (Coupon Management CRUD)
- **Severity:** Low
- **Test Cases:** `FR17-TC15`
- **Source Location:** `eshop-sut/backend/server.js:483-488`

## Steps to Reproduce
1. Send `DELETE /api/admin/coupons/999999` with an Admin JWT.

## Expected Result
- HTTP `404 Not Found` because coupon ID `999999` does not exist.

## Actual Result
- HTTP `200 OK` (`{"message":"Coupon deleted"}`).

## Screenshot
![BUG-FR17-04](../assets/bugs/BUG-FR17-04.png)
