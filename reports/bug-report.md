# Bug Report — EShop SUT (HW04 Automation Testing)

Tổng hợp **11 lỗi thật** của hệ thống `eshop-sut` được phát hiện bởi bộ kiểm thử tự động Playwright qua 3 trình duyệt (`chromium`, `firefox`, `webkit` — 132 lượt chạy, 54 failed đồng nhất do các lỗi dưới đây).

---

## Bảng tổng hợp lỗi

| Bug ID | Feature | Mức độ | Test Cases phát hiện | File GitHub Issue | Ảnh minh họa |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `BUG-FR04-01` | FR-04 | High | `FR04-TC02`, `TC03`, `TC07`, `TC08`, `TC12` | [BUG-FR04-01.md](issues/BUG-FR04-01.md) | [BUG-FR04-01.png](assets/bugs/BUG-FR04-01.png) |
| `BUG-FR04-02` | FR-04 | Critical | `FR04-TC14` | [BUG-FR04-02.md](issues/BUG-FR04-02.md) | [BUG-FR04-02.png](assets/bugs/BUG-FR04-02.png) |
| `BUG-FR04-03` | FR-04 | Medium | `FR04-TC11` | [BUG-FR04-03.md](issues/BUG-FR04-03.md) | [BUG-FR04-03.png](assets/bugs/BUG-FR04-03.png) |
| `BUG-FR04-04` | FR-04 | Critical | `FR04-TC15` | [BUG-FR04-04.md](issues/BUG-FR04-04.md) | [BUG-FR04-04.png](assets/bugs/BUG-FR04-04.png) |
| `BUG-FR10-01` | FR-10 | High | `FR10-TC07` | [BUG-FR10-01.md](issues/BUG-FR10-01.md) | [BUG-FR10-01.png](assets/bugs/BUG-FR10-01.png) |
| `BUG-FR10-02` | FR-10 | High | `FR10-TC08` | [BUG-FR10-02.md](issues/BUG-FR10-02.md) | [BUG-FR10-02.png](assets/bugs/BUG-FR10-02.png) |
| `BUG-FR10-03` | FR-10 | Critical | `FR10-TC14` | [BUG-FR10-03.md](issues/BUG-FR10-03.md) | [BUG-FR10-03.png](assets/bugs/BUG-FR10-03.png) |
| `BUG-FR17-01` | FR-17 | Medium | `FR17-TC06` | [BUG-FR17-01.md](issues/BUG-FR17-01.md) | [BUG-FR17-01.png](assets/bugs/BUG-FR17-01.png) |
| `BUG-FR17-02` | FR-17 | High | `FR17-TC07`, `TC08`, `TC09`, `TC10` | [BUG-FR17-02.md](issues/BUG-FR17-02.md) | [BUG-FR17-02.png](assets/bugs/BUG-FR17-02.png) |
| `BUG-FR17-03` | FR-17 | Critical | `FR17-TC14` | [BUG-FR17-03.md](issues/BUG-FR17-03.md) | [BUG-FR17-03.png](assets/bugs/BUG-FR17-03.png) |
| `BUG-FR17-04` | FR-17 | Low | `FR17-TC15` | [BUG-FR17-04.md](issues/BUG-FR17-04.md) | [BUG-FR17-04.png](assets/bugs/BUG-FR17-04.png) |

---

## Chi tiết từng Bug

### BUG-FR04-01 — Regex SĐT sai so với đặc tả
- **Vị trí:** `eshop-sut/frontend-web/src/pages/Profile.jsx:43`
- **Steps to Reproduce:** Đăng nhập -> `/profile` -> nhập SĐT hợp lệ `0912345678` (hoặc `02812345678`) -> bấm `Cập nhật`. (Ngược lại thử `9123456789` / `912345678`).
- **Expected:** Chấp nhận SĐT bắt đầu bằng `0`, 10–11 chữ số; từ chối SĐT không bắt đầu bằng `0`.
- **Actual:** Regex `/^[1-9][0-9]{8,9}$/` từ chối SĐT đầu `0` và chấp nhận SĐT 9–10 số không bắt đầu bằng `0`.
- **Evidence:** ![BUG-FR04-01](assets/bugs/BUG-FR04-01.png)

### BUG-FR04-02 — Leo thang đặc quyền qua `PUT /api/users/me` (`SEC-06`)
- **Vị trí:** `eshop-sut/backend/server.js:124-127`
- **Steps to Reproduce:** Đăng nhập user thường (`role = 'user'`) -> gọi `PUT /api/users/me` gửi kèm `"role": "admin"` -> gọi `GET /api/users/me`.
- **Expected:** Từ chối hoặc bỏ qua `role`; `role` vẫn là `"user"`.
- **Actual:** API trả `200 OK` và đổi `role` trong DB thành `"admin"`.
- **Evidence:** ![BUG-FR04-02](assets/bugs/BUG-FR04-02.png)

### BUG-FR04-03 — Chấp nhận Họ Tên toàn khoảng trắng
- **Vị trí:** `eshop-sut/frontend-web/src/pages/Profile.jsx` & `backend/server.js`
- **Steps to Reproduce:** Vào `/profile` -> nhập Họ Tên `"   "`, SĐT `912345678` -> bấm `Cập nhật`.
- **Expected:** Từ chối tên rỗng/chỉ gồm khoảng trắng.
- **Actual:** Alert `"Cập nhật thành công!"` và lưu `name = "   "` vào DB.
- **Evidence:** ![BUG-FR04-03](assets/bugs/BUG-FR04-03.png)

### BUG-FR04-04 — Stored XSS trên Header (`SEC-04`)
- **Vị trí:** `eshop-sut/frontend-web/src/App.jsx:27`
- **Steps to Reproduce:** Cập nhật `name` thành `<img src=x onerror="window.__fr04XssTriggered=true">Tester` -> mở `/profile`.
- **Expected:** Escape an toàn thành văn bản thuần, không chèn `<img>` và không chạy JS.
- **Actual:** Header dùng `dangerouslySetInnerHTML`, chèn thẳng thẻ `<img>` và thực thi `onerror`.
- **Evidence:** ![BUG-FR04-04](assets/bugs/BUG-FR04-04.png)

### BUG-FR10-01 — User vẫn hủy được đơn ở trạng thái `shipping`
- **Vị trí:** `eshop-sut/frontend-web/src/pages/Profile.jsx:200` & `backend/server.js:329`
- **Steps to Reproduce:** Tạo đơn -> Admin chuyển sang `shipping` -> User mở `/profile` hoặc gọi `PUT /api/orders/:id/cancel`.
- **Expected:** Ẩn nút `Hủy đơn` trên UI; API trả `400`, giữ `shipping`.
- **Actual:** UI vẫn hiển thị nút `Hủy đơn`; API trả `200 OK` và đổi trạng thái sang `canceled`.
- **Evidence:** ![BUG-FR10-01](assets/bugs/BUG-FR10-01.png)

### BUG-FR10-02 — Admin vẫn chuyển được `canceled` → `delivered`
- **Vị trí:** `eshop-sut/frontend-admin/src/App.jsx:862` & `backend/server.js:550`
- **Steps to Reproduce:** Đưa đơn về Final State `canceled` -> mở tab `Đơn hàng` trên Admin hoặc gọi `PUT /api/admin/orders/:id/status` với `{"status":"delivered"}`.
- **Expected:** Không có nút chuyển trạng thái; API trả `400`, giữ `canceled`.
- **Actual:** UI hiện nút `"Đánh dấu Đã giao"`; API trả `200 OK` và đổi sang `delivered`.
- **Evidence:** ![BUG-FR10-02](assets/bugs/BUG-FR10-02.png)

### BUG-FR10-03 — Thiếu kiểm tra quyền `admin` ở `PUT /api/admin/orders/:id/status` (`SEC-03`)
- **Vị trí:** `eshop-sut/backend/server.js:525`
- **Steps to Reproduce:** Dùng token user thường (`role = 'user'`) gọi `PUT /api/admin/orders/:id/status` với `{"status":"confirmed"}`.
- **Expected:** HTTP `403 Forbidden`; trạng thái giữ nguyên `pending`.
- **Actual:** HTTP `200 OK`; user thường tự đổi được trạng thái đơn hàng.
- **Evidence:** ![BUG-FR10-03](assets/bugs/BUG-FR10-03.png)

### BUG-FR17-01 — Tạo coupon trùng mã `SAVE10` trả HTTP `500`
- **Vị trí:** `eshop-sut/backend/server.js:477`
- **Steps to Reproduce:** Trong Admin tab `Mã Giảm Giá`, nhập mã đã tồn tại `SAVE10` và bấm `Tạo mã`.
- **Expected:** HTTP `400` hoặc `409` với thông báo trùng mã rõ ràng.
- **Actual:** Backend ném thẳng lỗi SQLite và trả HTTP `500`.
- **Evidence:** ![BUG-FR17-01](assets/bugs/BUG-FR17-01.png)

### BUG-FR17-02 — Không validate biên số khi tạo coupon (`discount_value`, `min_order_amount`, `max_uses_per_user`)
- **Vị trí:** `eshop-sut/backend/server.js:457-481` & `frontend-admin/src/App.jsx:659-675`
- **Steps to Reproduce:** Gửi coupon với `discount_value = 0` hoặc `-10`, `min_order_amount = -50000`, `max_uses_per_user = 0`.
- **Expected:** HTTP `400`, từ chối lưu vào DB.
- **Actual:** Cả UI (với `0`, `-10`, `-50000`) và API đều trả `200 OK` và lưu các coupon không hợp lệ.
- **Evidence:** ![BUG-FR17-02](assets/bugs/BUG-FR17-02.png)

### BUG-FR17-03 — Thiếu kiểm tra quyền `admin` ở các API Coupon (`SEC-03` / `FR-12`)
- **Vị trí:** `eshop-sut/backend/server.js:356, 457, 483`
- **Steps to Reproduce:** Dùng token user thường (`role = 'user'`) gọi `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`.
- **Expected:** Tất cả trả HTTP `403 Forbidden`.
- **Actual:** Cả 3 API đều trả HTTP `200 OK` cho user thường.
- **Evidence:** ![BUG-FR17-03](assets/bugs/BUG-FR17-03.png)

### BUG-FR17-04 — Xóa coupon không tồn tại trả HTTP `200`
- **Vị trí:** `eshop-sut/backend/server.js:483-488`
- **Steps to Reproduce:** Gọi `DELETE /api/admin/coupons/999999` với token Admin.
- **Expected:** HTTP `404 Not Found`.
- **Actual:** Trả HTTP `200 OK` (`{"message":"Coupon deleted"}`).
- **Evidence:** ![BUG-FR17-04](assets/bugs/BUG-FR17-04.png)
