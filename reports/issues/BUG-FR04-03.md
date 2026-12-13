# [BUG-FR04-03] Profile form accepts whitespace-only Name

- **Feature:** FR-04 (Personal Profile Management)
- **Severity:** Medium
- **Test Cases:** `FR04-TC11`
- **Source Location:** `eshop-sut/frontend-web/src/pages/Profile.jsx`, `eshop-sut/backend/server.js:118-135`

## Steps to Reproduce
1. Open `/profile` while logged in.
2. Fill `Họ Tên` with `"   "` (spaces only) and `Số điện thoại` with `912345678`.
3. Click `Cập nhật`.

## Expected Result
- Reject whitespace-only name and keep existing name in DB.

## Actual Result
- Shows alert `"Cập nhật thành công!"` and persists `"   "` as `name` in DB.

## Screenshot
![BUG-FR04-03](../assets/bugs/BUG-FR04-03.png)
