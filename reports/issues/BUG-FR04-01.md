# [BUG-FR04-01] Profile.jsx rejects valid phone numbers starting with 0

- **Feature:** FR-04 (Personal Profile Management)
- **Severity:** High
- **Test Cases:** `FR04-TC02`, `FR04-TC03`, `FR04-TC07`, `FR04-TC08`, `FR04-TC12`
- **Source Location:** `eshop-sut/frontend-web/src/pages/Profile.jsx:43`

## Steps to Reproduce
1. Login as a regular user and open `/profile`.
2. Enter valid phone `0912345678` (10 digits) or `02812345678` (11 digits) and click `Cập nhật`.
3. Alternatively enter invalid phone `9123456789` / `912345678` and click `Cập nhật`.

## Expected Result
- Accept phones starting with `0` with length 10–11 digits (`/^0[0-9]{9,10}$/`).
- Reject phones not starting with `0`.

## Actual Result
- Validation regex `/^[1-9][0-9]{8,9}$/` rejects valid `0...` phones and accepts 9–10 digit phones starting with `1–9`.

## Screenshot
![BUG-FR04-01](../assets/bugs/BUG-FR04-01.png)
