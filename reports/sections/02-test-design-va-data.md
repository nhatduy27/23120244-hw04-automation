## 2. THIẾT KẾ TEST CASE & DỮ LIỆU TÁCH RỜI (TASK 3)

Toàn bộ dữ liệu kiểm thử được tách khỏi file `.spec.js` và lưu tại `data/fr04-profile.json` (15 TCs) và `data/fr10-order-state.json` (14 TCs). Để tránh xung đột trạng thái khi chạy qua 3 trình duyệt, `utils/apiHelper.js` cấp tài khoản riêng cho mỗi test case (`createIsolatedUser()`), còn case dùng tài khoản mặc định `test@eshop.com` (`FR04-TC12`) được khôi phục trong khối `finally`.

### 2.1. Danh sách Test Cases FR-04 (`data/fr04-profile.json`)

| ID | Loại | Mô tả kịch bản kiểm thử | Kỳ vọng theo đặc tả |
| :--- | :--- | :--- | :--- |
| `FR04-TC01` | Positive | Hiển thị hồ sơ sau đăng nhập | Input Email disabled đúng giá trị; nút `Cập nhật` enabled |
| `FR04-TC02` | Positive | Cập nhật SĐT 10 số đầu `0` (`0912345678`) | Alert `"Cập nhật thành công!"`, lưu sau reload & `GET /api/users/me` |
| `FR04-TC03` | Edge | Cập nhật SĐT 11 số đầu `0` (`02812345678`) | Alert `"Cập nhật thành công!"`, lưu sau reload & DB |
| `FR04-TC04` | Positive | Email không thể chỉnh sửa qua UI | Input Email `disabled`; API giữ nguyên email gốc |
| `FR04-TC05` | Negative | SĐT đầu `0` nhưng chỉ có 9 số (`091234567`) | Từ chối cập nhật, DB không đổi |
| `FR04-TC06` | Negative | SĐT đầu `0` có 12 số (`091234567890`) | Từ chối cập nhật, DB không đổi |
| `FR04-TC07` | Negative | SĐT 10 số không bắt đầu bằng `0` (`9123456789`) | Từ chối cập nhật vì sai quy tắc đầu `0` |
| `FR04-TC08` | Negative | SĐT 9 số không bắt đầu bằng `0` (`912345678`) | Từ chối cập nhật |
| `FR04-TC09` | Negative | SĐT chứa ký tự chữ (`0912abc678`) | Từ chối cập nhật, DB không đổi |
| `FR04-TC10` | Negative | Bỏ trống trường Họ Tên (`""`) | HTML5 `required` chặn submit (`valueMissing = true`) |
| `FR04-TC11` | Edge | Nhập Họ Tên chỉ gồm khoảng trắng (`"   "`) | Từ chối cập nhật, không lưu tên rỗng vào DB |
| `FR04-TC12` | Edge | Cập nhật `test@eshop.com` với địa chỉ nhiều dòng & SĐT `0987654321` | Thành công và khôi phục dữ liệu ban đầu sau test |
| `FR04-TC13` | Negative | Truy cập `/profile` và API `/api/users/me` khi chưa đăng nhập | UI hiển thị `"Vui lòng đăng nhập"`; API GET/PUT trả `401` |
| `FR04-TC14` | Negative | Gửi `role: "admin"` trong `PUT /api/users/me` (`SEC-06`) | Client không thể tự đổi `role`; `role` giữ nguyên `"user"` |
| `FR04-TC15` | Edge | Tên chứa payload HTML/XSS (`<img src=x onerror=...>`) (`SEC-04`) | Escape an toàn trên Header, không chèn `<img>` và không thực thi JS |

### 2.2. Danh sách Test Cases FR-10 (`data/fr10-order-state.json`)

| ID | Loại | Mô tả kịch bản kiểm thử | Kỳ vọng theo đặc tả |
| :--- | :--- | :--- | :--- |
| `FR10-TC01` | Positive | Đơn hàng mới khởi tạo ở `pending` | Badge `"Chờ xác nhận"` (`bg-yellow-100`); User thấy `Hủy đơn`, Admin thấy `Xác nhận`/`Hủy` |
| `FR10-TC02` | Positive | Luồng hợp lệ `pending -> confirmed -> shipping -> delivered` qua Admin UI | Cập nhật đúng nhãn, class màu, mất nút thao tác khi `delivered` |
| `FR10-TC03` | Positive | User hủy đơn ở trạng thái `pending` qua Profile UI | Alert `"Hủy đơn thành công!"`, chuyển sang `"Đã hủy"`, Admin thấy đồng bộ |
| `FR10-TC04` | Positive | User hủy đơn ở trạng thái `confirmed` qua Profile UI | Alert `"Hủy đơn thành công!"`, chuyển sang `"Đã hủy"` |
| `FR10-TC05` | Positive | Admin hủy đơn ở trạng thái `pending` qua Admin UI | Chuyển `"Đã hủy"`, User Profile mất nút `Hủy đơn` |
| `FR10-TC06` | Positive | Admin hủy đơn ở trạng thái `confirmed` qua Admin UI | Chuyển `"Đã hủy"`, User Profile phản ánh `"Đã hủy"` |
| `FR10-TC07` | Negative | User hủy đơn khi đang ở trạng thái `shipping` (UI & API) | UI ẩn nút `Hủy đơn`; `PUT /api/orders/:id/cancel` trả `400`, giữ `shipping` |
| `FR10-TC08` | Negative | Chuyển từ Final State `canceled -> delivered` (Admin UI & API) | Admin UI không có nút chuyển; API trả `400`, giữ `canceled` |
| `FR10-TC09` | Negative | Final State `delivered` chặn mọi chuyển tiếp Admin & hủy của User | UI không có nút; mọi API chuyển/hủy trả `400`, giữ `delivered` |
| `FR10-TC10` | Negative | Final State `canceled` chặn chuyển về `pending`/`confirmed`/`shipping` & hủy lại | Mọi API trả `400`, giữ `canceled` |
| `FR10-TC11` | Negative | Nhảy cóc (`pending->shipping`, `pending->delivered`, `confirmed->delivered`) | API trả `400` (`Invalid state transition`), giữ nguyên trạng thái |
| `FR10-TC12` | Negative | Đi lùi (`confirmed->pending`, `shipping->confirmed`, `shipping->pending`) | API trả `400` (`Invalid state transition`), giữ nguyên trạng thái |
| `FR10-TC13` | Edge | Trạng thái lạ (`"refunded"`) & mã đơn không tồn tại (`999999`) | Trả `400` cho trạng thái lạ; `404` (`Order not found`) cho ID `999999` |
| `FR10-TC14` | Negative | User khác hủy đơn (`404`) & User thường gọi API Admin (`SEC-03`) | Chặn hủy chéo (`404`); user thường bị chặn `403` ở API Admin |

### 2.3. Assertion Patterns sử dụng

Cả 2 bộ test đều áp dụng **5 assertion patterns** phân biệt: (1) Trạng thái phần tử (`toBeVisible`, `toBeDisabled`, `toBeEnabled`, `toBeHidden`, `toHaveCount`); (2) Nội dung & thuộc tính (`toHaveValue`, `toHaveText`, `toHaveClass`, `toHaveAttribute`); (3) Điều hướng URL (`toHaveURL`); (4) Native Browser Dialog (`waitForEvent('dialog')`); (5) Kiểm tra HTTP Status & JSON payload từ API (`expect(res.status).toBe(...)`, `expect(body.status).toBe(...)`).
