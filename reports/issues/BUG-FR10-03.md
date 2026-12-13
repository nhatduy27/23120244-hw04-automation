# [BUG-FR10-03] PUT /api/admin/orders/:id/status missing admin role check (SEC-03)

- **Feature:** FR-10 / FR-12 / SEC-03
- **Severity:** Critical
- **Test Cases:** `FR10-TC14`
- **Source Location:** `eshop-sut/backend/server.js:525`

## Steps to Reproduce
1. Login as a regular user (`role = "user"`).
2. Call `PUT /api/admin/orders/:id/status` with `{"status":"confirmed"}` using the user JWT.

## Expected Result
- HTTP `403 Forbidden`; order status remains `pending`.

## Actual Result
- HTTP `200 OK`; regular user updates order status to `confirmed`.

## Screenshot
![BUG-FR10-03](../assets/bugs/BUG-FR10-03.png)
