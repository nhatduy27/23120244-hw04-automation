## 3. TỰ ĐỘNG HÓA & HUMAN REVIEW — FEATURE A: FR-04 (TASK 4)

### 3.1. Tiến trình AI từng bước & Lịch sử Commit

- **Bước 1 (Commit `f957988`):** Sinh bản đầu `pages/ProfilePage.js` và `tests/fr04-profile.spec.js` (12 TC) từ `Profile.jsx` và `data/fr04-profile.json`. Khi chạy thử trên Chromium, **12/12 test fail**.
- **Bước 2 (Commit `14d2466`):** Sửa locator `ProfilePage.js`, bỏ `waitForTimeout(300)`, bổ sung kiểm tra persistence sau `page.reload()` + `GET /api/users/me` và khôi phục `test@eshop.com`. Khi chạy lại Chromium, **3 passed / 9 failed** (lộ lỗi deadlock ở 6 test dùng `alert()` đồng bộ).
- **Bước 3 (Commit `cb4f72a`):** Khắc phục deadlock synchronous `window.alert()`, bổ sung `FR04-TC13`–`FR04-TC15` và chạy đầy đủ 15 TC trên cả 3 trình duyệt.

### 3.2. Phân tích lỗi AI sinh ra & Cách khắc phục (Gap Analysis)

| Vấn đề từ script AI ban đầu | Nguyên nhân | Cách khắc phục trong Human Review |
| :--- | :--- | :--- |
| `getByLabel('Họ Tên')` / `getByLabel('Email (Không đổi)')` timeout 12/12 | `Profile.jsx` viết `<label>` và `<input>` ngang hàng, thiếu `htmlFor`/`id` nên AI suy đoán sai ngữ nghĩa accessibility | Scope locator theo `<form>` + wrapper `div` chứa label (`locator('div').filter({ hasText: ... }).locator('input')`) và `getByPlaceholder` |
| Deadlock `locator.click()` timeout 10s ở 6 test validation SĐT | `Profile.jsx` gọi `alert(...)` đồng bộ trước khi `onSubmit` kết thúc; `click()` bị block chờ dialog đóng trong khi `await dialog.accept()` đặt sau `click()` | Đăng ký `.then(async d => { ... await d.accept(); })` trên `waitForEvent('dialog')` trước khi gọi `submitButton.click()` |
| Dùng `waitForTimeout(300)` & thiếu kiểm tra DB | Bản đầu chỉ kiểm tra text alert, chưa reload trang hoặc gọi API xác nhận lưu DB và chưa reset `test@eshop.com` | Loại bỏ `waitForTimeout`, bổ sung `page.reload()` + `getMyProfile()` và block `finally` khôi phục tài khoản mặc định |
| Thiếu các case bảo mật & biên (`TC13`–`TC15`) | Lần nhắc đầu chỉ tập trung kịch bản form cơ bản | Bổ sung test truy cập chưa đăng nhập (`401`), leo thang `role=admin` (`SEC-06`) và XSS ở Header (`SEC-04`) |

### 3.3. Kết quả chạy 3 trình duyệt & Lỗi thật của SUT (`FR-04`)

Thực thi **45 lượt chạy** (`15 TCs × 3 browsers`): **21 passed** (`7 TCs × 3`: `TC01`, `TC04`, `TC05`, `TC06`, `TC09`, `TC10`, `TC13`) và **24 failed** (`8 TCs × 3` — phản ánh đồng nhất các lỗi thật của SUT):

| Mã lỗi SUT | Test Case phát hiện | Vị trí mã nguồn SUT | Mô tả sai lệch so với đặc tả |
| :--- | :--- | :--- | :--- |
| `BUG-FR04-01` | `TC02`, `TC03`, `TC07`, `TC08`, `TC12` | `frontend-web/src/pages/Profile.jsx:43` | Regex `/^[1-9][0-9]{8,9}$/` từ chối SĐT hợp lệ đầu `0` (10–11 số) và chấp nhận SĐT 9–10 số không bắt đầu bằng `0` |
| `BUG-FR04-02` | `TC14` | `backend/server.js:124-127` | `PUT /api/users/me` cập nhật cả trường `role` nếu client gửi kèm `role: "admin"` (vi phạm `SEC-06`) |
| `BUG-FR04-03` | `TC11` | `frontend-web/src/pages/Profile.jsx` & `server.js` | Chấp nhận Họ Tên chỉ toàn khoảng trắng (`"   "`) và lưu vào CSDL |
| `BUG-FR04-04` | `TC15` | `frontend-web/src/App.jsx:27` | Header dùng `dangerouslySetInnerHTML` cho `user.name`, gây Stored XSS khi tên chứa thẻ HTML (`SEC-04`) |
