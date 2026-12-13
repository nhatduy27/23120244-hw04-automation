# [BUG-FR04-04] Stored XSS in Header greeting via dangerouslySetInnerHTML (SEC-04)

- **Feature:** FR-04 (Personal Profile Management) / SEC-04
- **Severity:** Critical
- **Test Cases:** `FR04-TC15`
- **Source Location:** `eshop-sut/frontend-web/src/App.jsx:27`

## Steps to Reproduce
1. Update user's `name` via `PUT /api/users/me` to `<img src=x onerror="window.__fr04XssTriggered=true">Tester`.
2. Navigate to `/profile` and inspect header greeting.

## Expected Result
- Render `user.name` as escaped plain text; 0 injected `<img>` elements; JS not executed.

## Actual Result
- Header uses `dangerouslySetInnerHTML`, injects `<img>`, and triggers `onerror` JS execution.

## Screenshot
![BUG-FR04-04](../assets/bugs/BUG-FR04-04.png)
