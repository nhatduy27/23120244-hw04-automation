## 5. TỔNG HỢP KẾT QUẢ CHẠY SUITE, GIT LOG & PHỤ LỤC

### 5.1. Tổng hợp thực thi đa trình duyệt (Unified Run)

Lệnh thực thi tổng hợp: `node scripts/run_tests.js tests/fr04-profile.spec.js tests/fr10-order-state.spec.js`  
HTML Report: `playwright-report/index.html` — Tiêu đề xác thực: **`EShop Automation Report — Run by: 23120244 | 2026-12-11T06:52:47.867Z`**

| Feature | Số TC | Trình duyệt | Tổng lượt chạy | Passed | Failed (do bug SUT) | Flaky |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| Smoke (`smoke.spec.js`) | 1 | Chromium, Firefox, WebKit | 3 | 3 | 0 | 0 |
| `FR-04` (`fr04-profile.spec.js`) | 15 | Chromium, Firefox, WebKit | 45 | 21 | 24 (8 TCs × 3) | 0 |
| `FR-10` (`fr10-order-state.spec.js`) | 14 | Chromium, Firefox, WebKit | 42 | 33 | 9 (3 TCs × 3) | 0 |
| **Tổng cộng (`FR-04` + `FR-10`)** | **29** | **3 browsers (6 feature runs)** | **87** | **54** | **33** | **0** |

### 5.2. Lịch sử Git Commits (Tính đến hết Task 5)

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

### 5.3. Nhật ký AI & Các hạng mục tiếp theo (Task 6–10)

- Chi tiết toàn bộ 8 lần tương tác với AI (công cụ, thời gian ISO, prompt và output) được ghi nhận theo thời gian thực trong `reports/ai-audit-report.md`.
- Các hạng mục chưa nằm trong phạm vi 5 task đầu và sẽ thực hiện ở Task 6–10: xây dựng Agent Skill & quay video thực thi `FR-17`, tổng hợp ≥ 9 browser runs toàn suite, log các bug đã phát hiện lên GitHub Issues kèm ảnh chụp, quay video demo tiếng Việt ≥ 5 phút, hoàn thiện AI Critique (200–300 từ), xuất `git_commit_log.txt` và đóng gói nộp Moodle.
