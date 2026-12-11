# Kế Hoạch Thực Hiện HW04 – Automation Testing (MSSV: 23120244)

> File này tổng hợp phân tích đề bài, phạm vi lựa chọn, thông tin kỹ thuật của SUT (`eshop-sut`) và lộ trình **10 Task theo đúng thứ tự thực hiện** để workspace `23120244-hw04-automation` có thể đọc và triển khai ngay.

---

## 1. Thông tin chung & Quy tắc bắt buộc

- **Bài tập:** `HW04-AI` — Automation Testing (Cá nhân, thang điểm 100)
- **Sinh viên thực hiện (MSSV):** `23120244`
- **Tài liệu đề bài:** `docs/hw04_automation_testing.md`, `docs/2026.HW04.Automation Testing_En.pdf`, `docs/Screenshot 2026-12-10 233322.png`
- **SUT:** `eshop-sut` (đặc tả tại `eshop-sut/README.md`, hướng dẫn chạy tại `eshop-sut/setup_guide.md`)
- **Công cụ:** Playwright (khuyến nghị) + Playwright HTML Reporter (hoặc Allure)
- **Thang điểm (Mục 15):**
  - Task 1 – Feature A (`FR-04`): **25 điểm**
  - Task 1 – Feature B (`FR-10`): **25 điểm**
  - Task 1 – Feature C (`FR-17`): **25 điểm**
  - Task 2 – Demo video: **15 điểm**
  - Agent Skills (Mục 7 & 15): **10 điểm**

### Các ràng buộc chống thiếu điểm / 0 điểm
1. **AI-First từng bước:** Không dùng 1 prompt chung chung; điều khiển AI theo từng bước (phân tích UI/spec → data → POM → spec → review/fix) và tự chịu trách nhiệm sửa code AI sinh ra.
2. **Số lượng Test Case:** ≥ **12 test cases / feature** (tổng ≥ **36 test cases**), kết hợp **Positive, Negative, Edge cases**.
3. **Data-driven:** Test data phải tách ra file `.csv` hoặc `.json` riêng (cấm hardcode inline array/object trong file `.spec.*`).
4. **Assertion Patterns:** Mỗi script dùng tối thiểu **3 assertion pattern khác nhau** (ví dụ: `toBeVisible()`/`toHaveText()`, `toHaveValue()`/`toBeDisabled()`, `toHaveURL()`/`toHaveCount()`, API status/body `expect(res.status()).toBe(...)`).
5. **Multi-browser:** Cả 3 features phải chạy trên ≥ **3 trình duyệt** (`chromium`, `firefox`, `webkit`) ⇒ ≥ **9 browser runs** (`3 features × 3 browsers`).
6. **Chống gian lận (Anti-AI-Cheat):**
   - HTML Report bắt buộc hiển thị rõ `"Run by: 23120244"` kèm **ISO timestamp** (trong title, header, footer hoặc metadata).
   - Video Demo chính (Task 2): YouTube **Unlisted**, ≥ **5 phút**, thuyết minh **tiếng Việt**, quay **face-cam** HOẶC mở terminal chạy `whoami` và `hostname`, và phải thuyết minh **ít nhất 1 lỗi trong script AI mà bạn đã tự sửa**.
7. **GitHub Public & Commit Log:**
   - Repo GitHub **public**.
   - Tối thiểu **8 commits thay đổi file test script** (`.spec.js`, `.spec.ts`, ...). Commit chỉ sửa `README`, `.md`, `.pdf` không được tính.
   - Xuất commit log ra file text (`git log --stat > git_commit_log.txt`).
8. **Bug Report & GitHub Issues:** Mọi test case fail do lỗi thật của SUT phải log vào Bug Report Markdown **và** mở **GitHub Issues** kèm screenshot minh họa.
9. **AI Audit Report & AI Critique (MD + PDF):**
   - AI Audit Report bắt đầu bằng `"I use AI tools for the following tasks,"` và ghi đủ 4 trường cho mỗi lần tương tác: **AI Tool**, **Date & Time**, **Prompt**, **AI Output**.
   - AI Critique: đoạn văn đúng **200–300 words** trả lời 3 câu hỏi (AI sai/thiên lệch/thiếu gì? Vì sao không phát hiện? Bài học phối hợp với AI?).
10. **Đóng gói nộp Moodle (thiếu bất kỳ tài liệu nào = 0 điểm):**
    - Tên file: `23120244_HW04_AI_Automation_<SelfAssessedGrade>.zip` (3 chữ số, vd `095`).
    - Đầy đủ: Main Report (MD + PDF), link GitHub public, multi-browser HTML Reports, link YouTube demo video, AI Critique & AI Audit Report (MD + PDF), Git commit log (`.txt`), Bug report + ảnh GitHub Issues, `README.md` (bảng tự chấm điểm + Test Summary Report), Agent Skill + link YouTube demo skill.

---

## 2. Phạm vi 3 Features được chọn & Chi tiết kỹ thuật SUT

Theo `docs/Screenshot 2026-12-10 233322.png` và `eshop-sut/README.md`:

### Tài khoản seed mặc định (`eshop-sut/backend/database.js`)
- **Backend API:** `http://localhost:3000`
- **Frontend Web:** `http://localhost:5173`
- **Frontend Admin:** `http://localhost:5174`
- **Admin:** `admin@eshop.com` / `Admin123!` (`role = 'admin'`) *(Lưu ý: `setup_guide.md` ghi nhầm `admin123`, DB seed thực tế trong `database.js` là `Admin123!`)*.
- **User:** `test@eshop.com` / `Test1234!` (`role = 'user'`)

### Feature A — FR-04: Quản lý hồ sơ cá nhân (`frontend-web` + API)
- **Đặc tả đúng:** Cập nhật Họ Tên, SĐT (bắt đầu bằng `0`, 10–11 chữ số), Địa chỉ giao hàng mặc định; Email không đổi qua UI; không tự đổi `role` (`SEC-06`).
- **File liên quan:** `eshop-sut/frontend-web/src/pages/Profile.jsx`, `eshop-sut/backend/server.js` (`GET/PUT /api/users/me`).
- **Lưu ý kỹ thuật & Bug cần kiểm chứng:**
  - UI dùng `window.alert()` khi cập nhật (Playwright bắt buộc xử lý `page.on('dialog', ...)`).
  - `Profile.jsx` đang validate SĐT bằng `/^[1-9][0-9]{8,9}$/` (sai với đặc tả đầu `0`, 10–11 số).
  - `PUT /api/users/me` ở `server.js` đang cho phép cập nhật `role` nếu client gửi kèm `role` trong body.

### Feature B — FR-10: Trạng thái đơn hàng – State Machine (`frontend-web` + `frontend-admin` + API)
- **Đặc tả đúng:** 5 trạng thái `pending` → `confirmed` → `shipping` → `delivered`, nhánh hủy `canceled` từ `pending` hoặc `confirmed`.
  - `delivered` và `canceled` là **Final States** (không chuyển tiếp được).
  - Khi đơn ở `shipping`, **User không được phép hủy** (chỉ Admin xử lý).
- **File liên quan:** `eshop-sut/frontend-web/src/pages/Profile.jsx`, `eshop-sut/frontend-admin/src/App.jsx`, `eshop-sut/backend/server.js` (`POST /api/checkout`, `PUT /api/orders/:id/cancel`, `PUT /api/admin/orders/:id/status`).
- **Lưu ý kỹ thuật & Bug cần kiểm chứng:**
  - Cần helper API tạo đơn mới trước mỗi test case để 3 browsers chạy độc lập (tránh race condition).
  - Admin chuyển trạng thái lỗi sẽ hiện `alert("Lỗi: ...")`.
  - `PUT /api/orders/:id/cancel` và `Profile.jsx` đang cho phép User hủy cả khi đơn ở trạng thái `shipping`.
  - `PUT /api/admin/orders/:id/status` và `frontend-admin/src/App.jsx` đang cho phép chuyển từ `canceled` → `delivered` (vi phạm Final State).

### Feature C — FR-17: Quản lý Coupon CRUD (`frontend-admin` + API) — *Để làm sau cùng cùng Agent Skill*
- **Đặc tả đúng:** Admin Thêm / Xem / Xóa mã giảm giá. Trường bắt buộc: `code` (unique), `type` (`percent`/`fixed`), `discount_value` (`> 0`), `expired_at`, `min_order_amount` (`>= 0`), `max_uses_per_user` (`>= 1`).
- **File liên quan:** `eshop-sut/frontend-admin/src/App.jsx` (tab `Mã Giảm Giá`), `eshop-sut/backend/server.js` (`GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`).
- **Lưu ý kỹ thuật & Bug cần kiểm chứng:**
  - Lỗi tạo/xóa coupon hiển thị bằng `alert(...)`.
  - Backend chưa kiểm tra `discount_value > 0`, `min_order_amount >= 0`, `max_uses_per_user >= 1` hay `role === 'admin'`.
  - Cần dùng mã coupon sinh kèm timestamp/suffix hoặc dọn dẹp sau test để 3 browsers chạy song song không bị đụng unique `code`.

---

## 3. Lộ trình 10 Task theo đúng thứ tự

### Task 1: Chuẩn bị & kiểm tra chạy hệ thống `eshop-sut`
1. Cài dependencies (nếu chưa có) cho `eshop-sut/backend`, `eshop-sut/frontend-web`, `eshop-sut/frontend-admin`.
2. Khởi tạo/reset DB bằng `node database.js` trong `eshop-sut/backend`.
3. Chạy và kiểm tra cả 3 dịch vụ (`:3000`, `:5173`, `:5174`) hoạt động, đăng nhập thành công `test@eshop.com / Test1234!` và `admin@eshop.com / Admin123!`.
- **Checkpoint:** Cả 3 cổng `:3000`, `:5173`, `:5174` phản hồi bình thường.

### Task 2: Tạo GitHub Repo Public & Dựng khung Playwright
1. Khởi tạo Git (nếu chưa có `.git` ở root dự án automation — lưu ý `eshop-sut` đã có `.git` riêng, nên cẩn thận cấu trúc repo để commit không bị nested git submodule ngoài ý muốn) và nối với repo GitHub **Public** (vd `23120244-hw04-automation`).
2. Khởi tạo Playwright (`package.json`, `playwright.config.js`), cài 3 browsers (`chromium`, `firefox`, `webkit`).
3. Tổ chức thư mục: `tests/`, `pages/`, `data/`, `utils/`.
4. Cấu hình `playwright.config.js`:
   - 3 projects: `chromium`, `firefox`, `webkit`.
   - Cấu hình `webServer` (tùy chọn tiện lợi) để tự chạy hoặc tái sử dụng 3 server của `eshop-sut`.
   - HTML Reporter hiển thị rõ `"Run by: 23120244"` kèm **ISO timestamp** (`new Date().toISOString()`).
5. Tạo file nhật ký AI Audit (`docs/ai_audit_log.md` hoặc `reports/ai-audit-report.md`) để ghi lại từng prompt & output theo thời gian thực.
- **Checkpoint:** Chạy smoke test qua 3 browsers sinh được HTML report có `"Run by: 23120244"` và ISO timestamp.

### Task 3: Chuẩn bị Test Case & Test Data tách rời cho FR-04 và FR-10
1. Lập danh sách ≥ **12 test cases** (Positive, Negative, Edge) cho `FR-04` và ≥ **12 test cases** cho `FR-10`.
2. Lưu toàn bộ dữ liệu test vào `data/fr04-profile.json` và `data/fr10-order-state.json` (tuyệt đối không hardcode trong `.spec.*`).
3. Xác định rõ ≥ 3 assertion pattern cho mỗi feature.
- **Checkpoint:** File data `.json` hoàn chỉnh, map rõ từng Test Case ID.

### Task 4: Tự động hóa Feature A — `FR-04` (Quản lý hồ sơ cá nhân)
1. Làm việc với AI **từng bước** (phân tích `Profile.jsx` → viết `pages/ProfilePage.js` → viết `tests/fr04-profile.spec.js` đọc từ `data/fr04-profile.json`, bao gồm cả test kiểm tra API không cho tự đổi `role`).
2. **Commit Git #1 (chạm `.spec`):** Commit bản script AI vừa sinh trước khi sửa *(để giữ diff minh họa cho Video Demo & Gap Analysis)*.
3. **Human Review & Fix:** Chạy trên 3 browsers, sửa các lỗi AI bỏ sót (xử lý `dialog`, selector bền vững, cô lập dữ liệu/reset profile về trạng thái ban đầu, assertion đủ mạnh...).
4. **Commit Git #2, #3 (chạm `.spec`):** Commit các bản chỉnh sửa & bổ sung edge cases cho `FR-04`.
- **Checkpoint:** `FR-04` chạy đầy đủ trên 3 browsers (3 runs), ghi nhận lỗi AI + bug thật của SUT (regex SĐT, đổi `role`...).

### Task 5: Tự động hóa Feature B — `FR-10` (Order State Machine)
1. Làm việc với AI **từng bước**:
   - Phân tích State Machine + UI `Profile.jsx` & `frontend-admin/src/App.jsx`.
   - Viết helper API (`utils/apiHelper.js`) tạo đơn hàng mới/đăng nhập lấy token cho từng test case để 3 browsers chạy song song không xung đột.
   - Viết POM (`AdminOrdersPage.js`, `UserOrdersPage.js`) + `tests/fr10-order-state.spec.js` (≥ 12 TC phủ luồng hợp lệ, User/Admin hủy ở `pending`/`confirmed`, User bị chặn hủy khi `shipping`, Final State `delivered`/`canceled`, chuyển trạng thái nhảy cóc...).
2. **Commit Git #4 (chạm `.spec`):** Commit bản AI sinh ban đầu.
3. **Human Review & Fix:** Chạy trên 3 browsers, xử lý triệt để race condition, `dialog`, đợi UI cập nhật sau API.
4. **Commit Git #5, #6 (chạm `.spec`):** Commit bản hoàn thiện cho `FR-10`.
- **Checkpoint:** `FR-10` chạy ổn định trên 3 browsers (tổng cộng 6 runs và ≥ 6 commits `.spec`).

### Task 6: Xây dựng Agent Skill (10 điểm)
1. Đóng gói kinh nghiệm làm `FR-04` và `FR-10` thành Agent Skill (`SKILL.md` + template/checklist):
   - Bước 1: Đọc spec & source UI để lấy locator.
   - Bước 2: Sinh file `.json` data ≥ 12 TCs (Positive/Negative/Edge).
   - Bước 3: Sinh POM + `.spec` dùng ≥ 3 assertion patterns, xử lý `dialog`, cô lập dữ liệu theo browser/worker, không dùng `waitForTimeout`.
   - Bước 4: Chạy trên 3 browsers với HTML report `Run by: 23120244` + ISO timestamp.
   - Bước 5: Checklist tự review lỗi AI.
- **Checkpoint:** Hoàn chỉnh thư mục Skill, sẵn sàng kích hoạt quay video cho `FR-17`.

### Task 7: Dùng Agent Skill làm Feature C — `FR-17` (Coupon CRUD) & Quay Video Skill
1. **Bật quay màn hình** (có âm thanh/thuyết minh).
2. Kích hoạt **Agent Skill** thực hiện trọn vẹn `FR-17` từ đầu đến cuối:
   - Sinh `data/fr17-coupon-crud.json` (≥ 12 TC: tạo `percent`/`fixed`, biên `min_order_amount = 0`, `max_uses_per_user = 1`, trùng `code`, `discount_value <= 0`, `min_order_amount < 0`, `max_uses_per_user < 1`, hết hạn, xóa coupon...).
   - Sinh POM & `tests/fr17-coupon-crud.spec.js`.
   - Chạy 3 browsers và mở HTML report.
3. Dừng quay và upload YouTube chế độ **Unlisted**.
4. **Commit Git #7 (bản Skill sinh) & Commit #8+ (bản review/fix cuối cho `FR-17`)**.
5. Chạy lại toàn bộ suite `FR-04`, `FR-10`, `FR-17` trên cả 3 browsers (**≥ 9 browser runs**) để lấy **HTML Report tổng hợp cuối cùng**.
- **Checkpoint:** ≥ 36 TC, ≥ 9 browser runs, ≥ 8 commits `.spec`, có link YouTube Video Agent Skill.

### Task 8: Log Bug thật lên GitHub Issues & Chụp Screenshot
1. Tổng hợp mọi test fail do bug thật của `eshop-sut` (FR-04, FR-10, FR-17).
2. Tạo từng **Issue** trên GitHub repo public (Steps to Reproduce, Expected vs Actual, đính kèm screenshot lỗi).
3. Chụp màn hình trang GitHub Issues và lưu vào báo cáo Bug Report.
- **Checkpoint:** Đủ GitHub Issues + screenshot minh họa + file Bug Report Markdown.

### Task 9: Quay Video Demo chính (Task 2 – 15 điểm)
1. Quay video **≥ 5 phút**, thuyết minh **tiếng Việt**, up YouTube chế độ **Unlisted**:
   - Đầu video: hiện **face-cam** HOẶC mở terminal chạy `whoami` và `hostname`.
   - Mở code 1 feature + file data `.json`, mở `git diff` chỉ rõ & giải thích **ít nhất 1 lỗi do AI sinh ra mà bạn đã tự sửa**.
   - Chạy trực tiếp lệnh Playwright cho feature đó trên **3 trình duyệt**.
   - Mở **HTML Report** vừa sinh ra, chỉ rõ `"Run by: 23120244"` + ISO timestamp + kết quả.
- **Checkpoint:** Link YouTube Unlisted ≥ 5 phút đạt đủ tiêu chí Anti-AI-Cheat.

### Task 10: Hoàn thiện Báo cáo, Xuất PDF, Kiểm tra Checklist & Nộp Moodle
1. Viết đầy đủ các file Markdown và xuất PDF:
   - Main Report (`MD + PDF`): mô tả quy trình AI từng bước, data-driven, ≥ 3 assertion patterns, kết quả ≥ 9 browser runs, Review & Gap Analysis.
   - AI Audit Report (`MD + PDF`): mở đầu `"I use AI tools for the following tasks,"` + đủ 4 trường cho mỗi tương tác.
   - AI Critique (`MD + PDF`): kiểm đếm đúng **200–300 words**.
   - Bug Report (`MD`) + ảnh chụp GitHub Issues.
2. Xuất `git_commit_log.txt` (`git log --stat > git_commit_log.txt`), kiểm tra có ≥ 8 commits sửa `.spec.*`.
3. Copy thư mục HTML Report multi-browser cuối cùng vào gói nộp.
4. Tạo `README.md` ở gốc gói nộp: bảng tự chấm điểm (Mục 15) + Test Summary Report + các link (GitHub public, Video Task 2, Video Agent Skill).
5. Nén thành **`23120244_HW04_AI_Automation_<DiemTuCham3ChuSo>.zip`** và kiểm tra lại toàn bộ file trước khi nộp Moodle.
