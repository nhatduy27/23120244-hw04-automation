# AI Audit Report — HW04 Automation Testing (MSSV: 23120244)

I use AI tools for the following tasks,

---

## Interaction Log

### Interaction #1 — Task 2: Thiết lập cấu trúc dự án Playwright & cấu hình Multi-Browser + Anti-AI-Cheat HTML Reporter
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T11:55:00+07:00
- **Prompt:**
  > Thiết kế cấu trúc thư mục Playwright (`tests/`, `pages/`, `data/`, `utils/`) và file `playwright.config.js` cho SUT `eshop-sut` (backend `:3000`, frontend-web `:5173`, frontend-admin `:5174`), hỗ trợ chạy song song 3 trình duyệt (`chromium`, `firefox`, `webkit`), cấu hình `webServer` khởi chạy cả 3 dịch vụ, và HTML Reporter hiển thị rõ `"Run by: 23120244"` kèm ISO timestamp (`new Date().toISOString()`).
- **AI Output:**
  > Sinh cấu trúc thư mục `tests/`, `pages/`, `data/`, `utils/`, file `.gitignore` (loại trừ `node_modules/`, `eshop-sut/`, `test-results/` để tránh xung đột nested `.git`), `package.json`, `playwright.config.js` với 3 projects (`chromium`, `firefox`, `webkit`), `webServer` cho 3 dịch vụ `eshop-sut`, reporter `html` có `title` chứa `"Run by: 23120244"` + ISO timestamp, và smoke test `tests/smoke.spec.js` xác minh cả 3 cổng hoạt động trên cả 3 trình duyệt.

