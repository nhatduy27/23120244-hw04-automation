## 7. TỔNG HỢP KẾT QUẢ CHẠY SUITE, GIT LOG & PHỤ LỤC

### 7.1. Tổng hợp thực thi đa trình duyệt (Unified 9-Run Suite)

Lệnh thực thi tổng hợp: `node scripts/run_tests.js tests/fr04-profile.spec.js tests/fr10-order-state.spec.js tests/fr17-coupon-crud.spec.js`  
HTML Report: `playwright-report/index.html` — Tiêu đề xác thực: **`EShop Automation Report — Run by: 23120244 | 2026-12-13T09:21:01.714Z`**

| Feature | Số TC | Trình duyệt | Tổng lượt chạy | Passed | Failed (do bug SUT) | Flaky |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| `FR-04` (`fr04-profile.spec.js`) | 15 | Chromium, Firefox, WebKit | 45 | 21 | 24 (8 TCs × 3) | 0 |
| `FR-10` (`fr10-order-state.spec.js`) | 14 | Chromium, Firefox, WebKit | 42 | 33 | 9 (3 TCs × 3) | 0 |
| `FR-17` (`fr17-coupon-crud.spec.js`) | 15 | Chromium, Firefox, WebKit | 45 | 24 | 21 (7 TCs × 3) | 0 |
| **Tổng cộng (3 features)** | **44** | **3 browsers (9 browser runs)** | **132** | **78** | **54** | **0** |

### 7.2. Lịch sử Git Commits (Tính đến hết Task 7)

| Hash | Thông điệp Commit | Nhóm | Chạm file `.spec.*` |
| :--- | :--- | :--- | :---: |
| `6c9776f` | `chore: initialize Playwright multi-browser framework and SUT runner` | Task 2 | Có (`smoke.spec.js`) |
| `f957988` | `feat(fr04): add initial AI-generated POM and profile spec (12 cases)` | Task 4 (#1) | Có (`fr04-profile.spec.js`) |
| `14d2466` | `fix(fr04): replace fragile getByLabel locators and add DB persistence assertions` | Task 4 (#2) | Có (`fr04-profile.spec.js`) |
| `cb4f72a` | `fix(fr04): resolve synchronous alert deadlock and add security/edge cases` | Task 4 (#3) | Có (`fr04-profile.spec.js`) |
| `284753e` | `feat(fr10): add initial AI-generated order state POMs and spec (12 cases)` | Task 5 (#4) | Có (`fr10-order-state.spec.js`) |
| `859c380` | `fix(fr10): use exact order ID regex locator, response sync, and soft assertions` | Task 5 (#5) | Có (`fr10-order-state.spec.js`) |
| `da61a97` | `feat(fr10): add edge input validation and access-control test cases` | Task 5 (#6) | Có (`fr10-order-state.spec.js`) |
| `f1dbdb2` | `chore: update multi-browser HTML report for FR-04 and FR-10` | Task 5 | Không (`playwright-report/`) |
| `e4c5dfa` | `docs(report): add HW04 Tasks 1-5 report sections, TOC, and export PDFs` | Báo cáo | Không (`reports/`) |
| `40c2b73` | `feat(skill): add eshop-playwright-automation Agent Skill and update report` | Task 6 | Không (`.agents/`) |
| `a0efa9e` | `feat(fr17): add Agent Skill-generated coupon CRUD POM, data, and spec (15 cases)` | Task 7 (#7) | Có (`fr17-coupon-crud.spec.js`) |

*Tổng số commit chạm file `.spec.js`: **8 commits** (đạt chuẩn tối thiểu ≥ 8 commits theo Mục 12).*

### 7.3. Nhật ký AI, Bug Report & Các hạng mục tiếp theo (Task 9–10)

- Toàn bộ 10 tương tác AI được lưu trong `reports/ai-audit-report.md` (kèm bản PDF `reports/AI_Audit_Report.pdf`).
- Tổng hợp **11 lỗi thật** kèm ảnh chụp màn hình (chỉ ghi chú 1 dòng) và 11 file issue mẫu sẵn sàng đăng GitHub Issues: `reports/bug-report.md`, `reports/issues/BUG-*.md`, `reports/assets/bugs/BUG-*.png`.
- Các bước tiếp theo: **Task 9** (quay Video Demo chính ≥ 5 phút tiếng Việt + `whoami`/`hostname` hoặc face-cam + thuyết minh 1 lỗi AI đã sửa), **Task 10** (AI Critique 200–300 từ, `git_commit_log.txt`, `README.md`, đóng gói `.zip`).
