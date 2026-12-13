## 6. TỰ ĐỘNG HÓA FEATURE C: FR-17 BẰNG AGENT SKILL (TASK 7)

### 6.1. Áp dụng Agent Skill & Chất lượng kiểm chứng

Feature C (`FR-17`: Quản lý Mã Giảm Giá / Coupon CRUD) được thực hiện bằng Agent Skill `.agents/skills/eshop-playwright-automation/` và ghi hình minh họa quá trình dùng Skill:

- **Dữ liệu & Code sinh ra (Commit `a0efa9e`):** `data/fr17-coupon-crud.json` (**15 TCs** đủ `positive`/`negative`/`edge`), `pages/AdminCouponsPage.js` (regex exact code match, đồng bộ `waitForResponse`, pre-attached `waitForEvent('dialog')`), bổ sung helper API coupon trong `utils/apiHelper.js`, và `tests/fr17-coupon-crud.spec.js` (dùng `uniqueSuffix()` + dọn dẹp trong `finally`).
- **Kiểm chứng `validate_skill_outputs.js`:** Đạt toàn bộ quality gates — 15 TCs (≥ 12), đủ 3 nhóm `positive`/`negative`/`edge`, 0 `waitForTimeout()` trong `.spec.js` và 4 file Page Objects, **5 assertion patterns** (`visibility/state/count`, `text/value/class/attr`, `url`, `dialog`, `api status/payload`), và HTML report gắn `"Run by: 23120244"`.

### 6.2. Kết quả chạy 3 trình duyệt & Lỗi thật của SUT (`FR-17`)

Thực thi **45 lượt chạy** (`15 TCs × 3 browsers`): **24 passed** (`8 TCs × 3`: `TC01`–`TC05`, `TC11`–`TC13`) và **21 failed** (`7 TCs × 3` — đồng nhất trên Chromium, Firefox, WebKit):

| Mã lỗi SUT | Test Case phát hiện | Vị trí mã nguồn SUT | Mô tả sai lệch so với đặc tả |
| :--- | :--- | :--- | :--- |
| `BUG-FR17-01` | `TC06` | `backend/server.js:477` | Tạo coupon trùng mã `SAVE10` trả HTTP `500` thay vì `400`/`409` |
| `BUG-FR17-02` | `TC07`, `TC08`, `TC09`, `TC10` | `backend/server.js:457-481` & `App.jsx:659-675` | Không validate biên `discount_value > 0` (`0`, `-10`), `min_order_amount >= 0` (`-50000`) và `max_uses_per_user >= 1` (`0`) |
| `BUG-FR17-03` | `TC14` | `backend/server.js:356, 457, 483` | `GET /api/coupons`, `POST/DELETE /api/admin/coupons` thiếu kiểm tra `req.user.role === 'admin'` (`SEC-03` / `FR-12`) |
| `BUG-FR17-04` | `TC15` | `backend/server.js:483-488` | `DELETE /api/admin/coupons/999999` trả `200 OK` thay vì `404` |
