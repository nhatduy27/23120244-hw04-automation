## 4. TỰ ĐỘNG HÓA & HUMAN REVIEW — FEATURE B: FR-10 (TASK 5)

### 4.1. Tiến trình AI từng bước & Lịch sử Commit

- **Bước 1 (Commit `284753e`):** Mở rộng `utils/apiHelper.js` (tạo đơn, nâng trạng thái qua Admin API), tạo `pages/UserOrdersPage.js`, `pages/AdminOrdersPage.js` và `tests/fr10-order-state.spec.js` (12 TC). Chạy Chromium đạt **10 passed / 2 failed**.
- **Bước 2 (Commit `859c380`):** Thay locator chuỗi con bằng regex exact match cho ID đơn, đồng bộ API response, bổ sung kiểm tra chéo UI User–Admin và `expect.soft()`.
- **Bước 3 (Commit `da61a97`):** Bổ sung `FR10-TC13` (trạng thái lạ & ID không tồn tại) và `FR10-TC14` (quyền sở hữu & phân quyền Admin API), chạy đầy đủ 14 TC trên 3 trình duyệt.

### 4.2. Phân tích lỗi AI sinh ra & Cách khắc phục (Gap Analysis)

| Vấn đề từ script AI ban đầu | Nguyên nhân | Cách khắc phục trong Human Review |
| :--- | :--- | :--- |
| `hasText: '#${orderId}'` dễ xung đột strict mode | Khi DB có nhiều đơn (`#1` và `#10`, `#11`...), substring `#1` khớp nhiều hàng trong bảng Admin | Dùng regex `new RegExp('^#' + orderId + '$')` trên cột `td` đầu tiên và `exact: true` cho nút |
| Dùng `waitForTimeout(400)` sau thao tác chuyển/hủy đơn | Chờ cứng dễ gây race condition khi `axios.put` + `fetchOrders`/`fetchData` phản hồi chậm trên Firefox/WebKit | Bắt đồng thời `waitForResponse` (`PUT` + `GET` refresh) và `waitForEvent('dialog')` bằng `Promise.all` |
| Assertion cứng dừng sớm ở `TC07` và `TC08` | Lỗi UI làm test throw trước khi kịp kiểm tra API `PUT /api/orders/:id/cancel` và `PUT /api/admin/orders/:id/status` | Chuyển sang `expect.soft()` cho từng kiểm tra UI và API để phát hiện đồng thời lỗi ở cả 2 tầng trong 1 lần chạy |
| Thiếu kiểm tra chéo UI User–Admin, CSS class & Access Control | Bản đầu chỉ xác minh trên 1 giao diện và thiếu test phân quyền API | Bổ sung kiểm tra badge class (`bg-*-100`), đồng bộ giữa User Profile & Admin Orders, cùng `TC13`–`TC14` |

### 4.3. Kết quả chạy 3 trình duyệt & Lỗi thật của SUT (`FR-10`)

Thực thi **42 lượt chạy** (`14 TCs × 3 browsers`): **33 passed** (`11 TCs × 3`: `TC01`–`TC06`, `TC09`–`TC13`) và **9 failed** (`3 TCs × 3` — đồng nhất trên Chromium, Firefox, WebKit):

| Mã lỗi SUT | Test Case phát hiện | Vị trí mã nguồn SUT | Mô tả sai lệch so với đặc tả |
| :--- | :--- | :--- | :--- |
| `BUG-FR10-01` | `TC07` | `Profile.jsx:200` & `server.js:329` | Giao diện vẫn hiển thị nút `Hủy đơn` và API cho phép User hủy đơn ở trạng thái `shipping` (`200 OK`) |
| `BUG-FR10-02` | `TC08` | `frontend-admin/src/App.jsx:862` & `server.js:550` | Admin UI hiện nút `"Đánh dấu Đã giao"` ở trạng thái kết thúc `canceled` và API cho phép chuyển `canceled -> delivered` |
| `BUG-FR10-03` | `TC14` | `backend/server.js:525` | `PUT /api/admin/orders/:id/status` chỉ dùng `authenticateToken`, không kiểm tra `req.user.role === 'admin'` (`SEC-03` / `FR-12`) |
