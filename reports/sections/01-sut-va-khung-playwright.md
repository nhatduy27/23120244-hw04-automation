## 1. TỔNG QUAN, MÔI TRƯỜNG SUT & KHUNG PLAYWRIGHT (TASK 1–2)

### 1.1. Phạm vi tính năng lựa chọn

| Pool | Mã tính năng | Tên tính năng | Trạng thái (Phạm vi Task 1–5) |
| :--- | :--- | :--- | :--- |
| Pool A | `FR-04` | Quản lý hồ sơ cá nhân (`frontend-web` + API) | Đã tự động hóa & chạy 3 trình duyệt (15 TCs) |
| Pool B | `FR-10` | Trạng thái đơn hàng – State Machine (`frontend-web` + `frontend-admin` + API) | Đã tự động hóa & chạy 3 trình duyệt (14 TCs) |
| Pool C | `FR-17` | Quản lý Coupon CRUD (`frontend-admin` + API) | Đã tự động hóa bằng Agent Skill & chạy 3 trình duyệt (15 TCs) |

### 1.2. Task 1 — Cài đặt & kiểm chứng hệ thống `eshop-sut`

- **Cài đặt dependencies & khởi tạo dữ liệu:** Chạy `npm install` cho `eshop-sut/backend`, `eshop-sut/frontend-web`, `eshop-sut/frontend-admin`, sau đó chạy `node eshop-sut/backend/database.js` để tạo và seed SQLite. Lưu ý thực tế: `server.js` gọi `require('./database')` nên mỗi lần khởi động backend sẽ reset dữ liệu về trạng thái ban đầu; tài khoản Admin seed thực tế trong `database.js` là `admin@eshop.com / Admin123!` (khác `admin123` ghi trong `setup_guide.md`).
- **Kiểm chứng hoạt động:** Cả 3 cổng phản hồi HTTP `200` (`http://127.0.0.1:3000/api/products`, `http://127.0.0.1:5173`, `http://127.0.0.1:5174`) và đăng nhập thành công cả 2 tài khoản `test@eshop.com / Test1234!` (`role = user`) và `admin@eshop.com / Admin123!` (`role = admin`).

### 1.3. Task 2 — Cấu trúc Git, Playwright Multi-Browser & Chống gian lận

- **Cấu trúc thư mục & Git:** Tạo cấu trúc chuẩn `tests/`, `pages/`, `data/`, `utils/`, `scripts/`, `reports/`. File `.gitignore` loại trừ `eshop-sut/`, `node_modules/`, `test-results/` để tránh xung đột nested `.git` với repo gốc `eshop-sut`. Remote `origin` nối tới `https://github.com/nhatduy27/23120244-hw04-automation.git`.
- **Cấu hình `playwright.config.js` & `scripts/run_tests.js`:**
  - Chạy tuần tự trên **3 trình duyệt**: `chromium`, `firefox`, `webkit` (`@playwright/test` v1.66.0).
  - Runner `scripts/run_tests.js` khởi chạy 3 dịch vụ `eshop-sut` gắn `127.0.0.1` (tránh xung đột cổng IPv6 `::1:5173` và lỗi Playwright treo process Vite khi teardown trên Windows), chờ sẵn sàng rồi gọi `npx playwright test`, sau đó thu hồi process tree bằng `taskkill /T /F`.
  - HTML Reporter (`playwright-report/index.html`) cấu hình `title` và `metadata` hiển thị trực quan `"EShop Automation Report — Run by: 23120244 | <ISO timestamp>"`.
- **Kiểm chứng Smoke Test (`tests/smoke.spec.js`):** Chạy `SMK-01` trên 3 trình duyệt đạt **3 passed (11.4s)**, xác nhận tiêu đề và phần thân HTML report hiển thị rõ `Run by: 23120244` và ISO timestamp.
