# EShop SUT Technical Conventions for Playwright

## 1. Service Ports & Base URLs
- Backend API: `http://127.0.0.1:3000` (React source calls `http://localhost:3000` with CORS `*`).
- Frontend Web: `http://127.0.0.1:5173` (always pass `--host 127.0.0.1` to Vite via `scripts/run_tests.js` to avoid IPv6 `::1:5173` host collisions on Windows).
- Frontend Admin: `http://127.0.0.1:5174`.

## 2. Authentication & Seeded Accounts
- Default User (`role = 'user'`): `test@eshop.com` / `Test1234!`.
- Default Admin (`role = 'admin'`): `admin@eshop.com` / `Admin123!` (note: `setup_guide.md` mentions `admin123`, but `database.js` seeds `Admin123!`).
- Client Token Storage:
  - `frontend-web` stores JWT in `localStorage.getItem('token')`.
  - `frontend-admin` stores JWT in `localStorage.getItem('adminToken')` and sends `Authorization: Bearer <token>`.

## 3. Database Lifecycle
- `backend/server.js` imports `./database`, which calls `initDatabase()` on startup and drops/re-seeds all SQLite tables (`categories`, `coupons`, `coupon_usage`, `users`, `products`, `orders`).
- Never restart `server.js` mid-test-suite; rely on `scripts/run_tests.js` to start all 3 servers once per test run.

## 4. Known UI Quirks Affecting Locators & Waits
- **Unlinked `<label>` tags:** Forms in `Profile.jsx` and `frontend-admin/src/App.jsx` render `<label>` and `<input>` as siblings without `htmlFor`/`id`. Prefer container scoping (`locator('div').filter({ hasText: ... }).locator('input')`) or `getByPlaceholder(...)`.
- **Synchronous vs Asynchronous `window.alert()`:** Client-side validation calls `alert(...)` inside `onSubmit` before `click()` resolves; API error handlers call `alert(...)` after `await axios...`. Always register `page.waitForEvent('dialog')` with `.then(async d => { ... await d.accept(); })` prior to `.click()`.
- **Vite / Admin state updates:** After mutations (`POST`/`PUT`/`DELETE`), components re-fetch data via `fetchData()` / `fetchOrders()`. Wait for both the mutation response and the refresh `GET` response instead of using `waitForTimeout`.
