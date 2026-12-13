# [BUG-FR04-02] PUT /api/users/me allows privilege escalation via role field (SEC-06)

- **Feature:** FR-04 (Personal Profile Management) / SEC-06
- **Severity:** Critical
- **Test Cases:** `FR04-TC14`
- **Source Location:** `eshop-sut/backend/server.js:124-127`

## Steps to Reproduce
1. Login as a regular user (`role = "user"`).
2. Send `PUT /api/users/me` with `{"name":"Regular User","phone":"0912345678","shipping_address":"227 Nguyen Van Cu","role":"admin"}`.
3. Call `GET /api/users/me`.

## Expected Result
- Client cannot modify `role`; request is rejected or `role` stays `"user"`.

## Actual Result
- API returns HTTP `200` and updates user's `role` to `"admin"` in SQLite.

## Screenshot
![BUG-FR04-02](../assets/bugs/BUG-FR04-02.png)
