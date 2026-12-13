# [BUG-FR17-01] Duplicate coupon code SAVE10 returns HTTP 500 instead of 400/409

- **Feature:** FR-17 (Coupon Management CRUD)
- **Severity:** Medium
- **Test Cases:** `FR17-TC06`
- **Source Location:** `eshop-sut/backend/server.js:477`

## Steps to Reproduce
1. Open Admin `Mã Giảm Giá` tab.
2. Enter existing code `SAVE10` with valid values and submit `Tạo mã`.

## Expected Result
- HTTP `400` or `409` with clear duplicate-code validation message.

## Actual Result
- Backend exposes SQLite unique constraint error with HTTP `500`.

## Screenshot
![BUG-FR17-01](../assets/bugs/BUG-FR17-01.png)
