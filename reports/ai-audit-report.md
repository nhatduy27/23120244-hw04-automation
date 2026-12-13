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

### Interaction #2 — Task 3: Thiết kế Test Cases & Tách Test Data JSON cho FR-04 và FR-10
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T12:56:00+07:00
- **Prompt:**
  > Dựa trên đặc tả `docs/hw04_automation_testing.md` (FR-04, FR-10, SEC-03, SEC-04, SEC-06) và mã nguồn SUT, hãy thiết kế >= 12 test cases (Positive, Negative, Edge) cho mỗi feature FR-04 và FR-10, lưu hoàn toàn dữ liệu vào `data/fr04-profile.json` và `data/fr10-order-state.json`, và xác định >= 3 assertion patterns riêng biệt cho từng feature.
- **AI Output:**
  > Đã tạo `data/fr04-profile.json` (15 test cases: xem/cập nhật hồ sơ, biên SĐT 10-11 số đầu 0, từ chối SĐT 9/12 số hoặc không bắt đầu bằng 0 hoặc có chữ, email disabled, tên rỗng/khoảng trắng, tài khoản mặc định `test@eshop.com`, chưa đăng nhập, leo thang đặc quyền `role=admin`, và kiểm tra thoát chuỗi XSS ở Header) cùng `data/fr10-order-state.json` (14 test cases: trạng thái khởi tạo `pending`, luồng đầy đủ `pending->confirmed->shipping->delivered`, user/admin hủy ở `pending`/`confirmed`, chặn user hủy ở `shipping`, chặn chuyển từ final states `delivered`/`canceled`, chặn nhảy cóc/đi lùi trạng thái, trạng thái không hợp lệ/orderId không tồn tại, kiểm soát quyền sở hữu & quyền admin).

### Interaction #3 — Task 4 (Bước 1): Sinh POM & Script ban đầu cho FR-04
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T13:00:00+07:00
- **Prompt:**
  > Phân tích `eshop-sut/frontend-web/src/pages/Profile.jsx` và dữ liệu `data/fr04-profile.json`. Tạo helper `utils/apiHelper.js`, Page Object `pages/ProfilePage.js`, và file test ban đầu `tests/fr04-profile.spec.js` đọc dữ liệu từ JSON cho 12 test cases đầu (`FR04-TC01` đến `FR04-TC12`).
- **AI Output:**
  > Sinh `utils/apiHelper.js`, bản POM đầu tiên `pages/ProfilePage.js` (dùng `getByLabel(...)` và `page.once('dialog')` kèm `waitForTimeout(300)`), và `tests/fr04-profile.spec.js` bản khởi tạo chưa bổ sung reset tài khoản mặc định, chưa kiểm tra DB persistence sau reload, và chưa có các test bảo mật `FR04-TC13`–`FR04-TC15`.

### Interaction #4 — Task 4 (Bước 2 - Human Review & Fix): Sửa lỗi POM, dialog timing & bổ sung DB persistence cho FR-04
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T13:05:00+07:00
- **Prompt:**
  > Script ban đầu thất bại 12/12 trên Chromium vì `Profile.jsx` không gắn `for`/`id` vào `<label>` nên `getByLabel` không tìm thấy element. Hãy sửa `pages/ProfilePage.js` sang locator bền vững theo cấu trúc form/placeholder, bỏ `waitForTimeout(300)` để dùng `page.waitForEvent('dialog')`, đồng thời nâng cấp `tests/fr04-profile.spec.js` kiểm tra persistence sau `page.reload()` + `GET /api/users/me` và khôi phục `test@eshop.com` trong `finally`.
- **AI Output:**
  > Cập nhật `pages/ProfilePage.js` (scoping theo `<form>` + `div`/`placeholder`, đồng bộ `waitForEvent('dialog')`) và `tests/fr04-profile.spec.js` với kiểm chứng DB persistence và cleanup trong `finally`.

### Interaction #5 — Task 4 (Bước 3 - Fix Dialog Deadlock & Thêm Edge/Security Cases): Hoàn thiện FR-04
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T13:12:00+07:00
- **Prompt:**
  > Khi chạy Commit #2 trên Chromium, 6 test cases có client-side `alert()` bị timeout 10s ở `submitButton.click()` do deadlock (`click()` không kết thúc khi `alert()` đồng bộ chưa được `accept()`, trong khi code `await dialog.accept()` nằm sau `click()`). Hãy sửa cơ chế xử lý `dialog` bằng `.then(async d => { ... await d.accept(); })` trước khi click, và bổ sung đầy đủ 3 test cases còn lại (`FR04-TC13` chưa đăng nhập, `FR04-TC14` SEC-06 `role=admin`, `FR04-TC15` SEC-04 XSS).
- **AI Output:**
  > Sửa `pages/ProfilePage.js` giải quyết triệt để deadlock synchronous `window.alert()`, mở rộng `tests/fr04-profile.spec.js` phủ toàn bộ 15/15 test cases trong `data/fr04-profile.json`, và chạy kiểm chứng trên cả 3 trình duyệt (`chromium`, `firefox`, `webkit`).

### Interaction #6 — Task 5 (Bước 1): Sinh API Helper, POMs & Script ban đầu cho FR-10
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T13:20:00+07:00
- **Prompt:**
  > Phân tích State Machine FR-10 trong `Profile.jsx`, `frontend-admin/src/App.jsx` và `backend/server.js`. Bổ sung các helper API tạo đơn hàng và chuyển trạng thái vào `utils/apiHelper.js`, tạo 2 Page Objects `pages/UserOrdersPage.js` và `pages/AdminOrdersPage.js`, cùng bản script đầu tiên `tests/fr10-order-state.spec.js` đọc dữ liệu từ `data/fr10-order-state.json` cho 12 test cases đầu.
- **AI Output:**
  > Đã mở rộng `utils/apiHelper.js`, tạo `pages/UserOrdersPage.js`, `pages/AdminOrdersPage.js` và `tests/fr10-order-state.spec.js` bản khởi tạo (dùng `hasText: '#${orderId}'`, `waitForTimeout(400)` sau click/cancel, chưa dùng regex exact match cho ID đơn hàng và chưa bao gồm `FR10-TC13`, `FR10-TC14`).

### Interaction #7 — Task 5 (Bước 2 - Human Review & Fix): Khắc phục xung đột ID đơn hàng, race condition & soft assertions cho FR-10
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T13:28:00+07:00
- **Prompt:**
  > Rà soát bản script FR-10 ban đầu: (1) `hasText: '#${orderId}'` dễ trùng `#1` với `#10/#11` khi chạy nhiều browser liên tiếp; (2) thay `waitForTimeout(400)` bằng `waitForResponse` kết hợp `waitForEvent('dialog').then(...)` để đồng bộ API & bảng dữ liệu; (3) bổ sung kiểm tra đồng bộ trạng thái giữa User Profile & Admin UI, CSS badge class, URL, và dùng `expect.soft()` ở `FR10-TC07`, `FR10-TC08` để kiểm chứng cả UI lẫn Backend API.
- **AI Output:**
  > Cập nhật `pages/UserOrdersPage.js`, `pages/AdminOrdersPage.js` (regex exact match `^#${orderId}$` trên cột ID đầu tiên, đồng bộ `waitForResponse` cho PUT + GET refresh), và `tests/fr10-order-state.spec.js` với kiểm tra chéo UI User–Admin và `expect.soft()`.

### Interaction #8 — Task 5 (Bước 3 - Mở rộng Edge & Access-Control Cases): Hoàn thiện FR-10
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T13:34:00+07:00
- **Prompt:**
  > Bổ sung `FR10-TC13` (trạng thái không hợp lệ `"refunded"`, orderId không tồn tại `999999`) và `FR10-TC14` (kiểm soát quyền sở hữu hủy đơn giữa 2 user và kiểm tra quyền `role=admin` cho API `/api/admin/orders/:id/status` theo SEC-03) vào `tests/fr10-order-state.spec.js`, sau đó chạy kiểm chứng trên cả 3 trình duyệt (`chromium`, `firefox`, `webkit`).
- **AI Output:**
  > Hoàn thiện `tests/fr10-order-state.spec.js` phủ toàn bộ 14/14 test cases từ `data/fr10-order-state.json` và chạy kiểm chứng đa trình duyệt cho cả `FR-04` và `FR-10`.

### Interaction #9 — Task 6: Đóng gói kinh nghiệm FR-04 & FR-10 thành Agent Skill
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-11T15:26:00+07:00
- **Prompt:**
  > Đọc chuẩn tạo skill của Antigravity (`agy-customizations`) và đóng gói quy trình tự động hóa Playwright cho EShop thành Agent Skill tại `.agents/skills/eshop-playwright-automation/` gồm: `SKILL.md` (5 bước từ phân tích spec/JSX, sinh JSON ≥ 12 TC, sinh POM/spec chống deadlock dialog & không dùng `waitForTimeout`, chạy 3 trình duyệt với HTML report `Run by: 23120244`, tự review), `references/`, `resources/`, và script kiểm tra chất lượng `scripts/validate_skill_outputs.js`.
- **AI Output:**
  > Đã tạo hoàn chỉnh bộ Agent Skill tại `.agents/skills/eshop-playwright-automation/`, kiểm chứng `validate_skill_outputs.js` đạt `[PASS]` trên cả `FR-04` và `FR-10`, cập nhật báo cáo `reports/sections/05-agent-skill.md` và export lại PDF.

### Interaction #10 — Task 7: Áp dụng Agent Skill cho Feature C (FR-17) & Chạy tổng hợp 9 browser runs
- **AI Tool:** Antigravity (Gemini)
- **Date & Time:** 2026-12-13T16:28:00+07:00
- **Prompt:**
  > Thực thi Agent Skill `eshop-playwright-automation` cho Feature C (`FR-17`: Quản lý Coupon CRUD), kiểm tra bằng `validate_skill_outputs.js`, commit `FR-17`, chạy tổng hợp toàn bộ 3 features (`FR-04`, `FR-10`, `FR-17`) trên 3 trình duyệt và cập nhật báo cáo.
- **AI Output:**
  > Hoàn thành kiểm chứng `FR-17` (`15 TCs`, `5 assertion patterns`, 0 `waitForTimeout()`, tất cả quality gates `[PASS]`), commit `a0efa9e` (đạt 8 commits chạm `.spec.js`), chạy tổng hợp 132 lượt chạy (`78 passed / 54 failed / 0 flaky`, 9 browser runs), cập nhật `playwright-report/index.html` và báo cáo.

