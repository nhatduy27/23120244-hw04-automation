## 5. XÂY DỰNG AGENT SKILL (TASK 6)

Để chuẩn hóa quy trình tự động hóa dữ liệu tách rời và đa trình duyệt cho các tính năng tiếp theo (như `FR-17` ở Task 7), kinh nghiệm triển khai và human review từ `FR-04` và `FR-10` đã được đóng gói thành Antigravity Agent Skill tại `.agents/skills/eshop-playwright-automation/`.

### 5.1. Cấu trúc Agent Skill (`.agents/skills/eshop-playwright-automation/`)

| Thành phần | Vai trò |
| :--- | :--- |
| `SKILL.md` | Chỉ dẫn 5 bước chuẩn từ phân tích spec/JSX, sinh data JSON, viết POM/spec đến chạy 3 trình duyệt và tự review |
| `references/sut-conventions.md` | Quy ước kỹ thuật đặc thù của `eshop-sut` (`127.0.0.1` Vite, `localStorage` keys `token`/`adminToken`, DB reset khi khởi động `server.js`, `<label>` thiếu `htmlFor`) |
| `references/review-checklist.md` | Checklist tự kiểm tra 4 nhóm lỗi AI thường gặp (selector, sync/dialog, cô lập dữ liệu, assertion & commit history) |
| `resources/data-template.json` | Khuôn mẫu JSON chuẩn (≥ 12 TCs, đủ `positive`/`negative`/`edge`, `executionMode`, `expected`) |
| `resources/spec-template.js` | Khuôn mẫu `.spec.js` dùng `uniqueSuffix()`, khối `finally` dọn dữ liệu, ≥ 3 assertion patterns và header `Run by: 23120244` |
| `scripts/validate_skill_outputs.js` | Script Node kiểm tra tự động quality gates (số lượng TC, đủ 3 loại, không `waitForTimeout` trong `.spec.js` & `pages/`, ≥ 3 assertion patterns, cấu hình 3 trình duyệt & `Run by: 23120244`) |

### 5.2. Kiểm chứng Skill trên `FR-04` và `FR-10`

Chạy `node .agents/skills/eshop-playwright-automation/scripts/validate_skill_outputs.js` kiểm tra chéo cho cả `tests/fr04-profile.spec.js` và `tests/fr10-order-state.spec.js`:

- `FR-04`: 15 test cases (`positive`, `negative`, `edge`), 0 `waitForTimeout()`, 4 assertion patterns, HTML report hợp lệ — **All skill quality gates passed**.
- `FR-10`: 14 test cases (`positive`, `negative`, `edge`), 0 `waitForTimeout()`, 4 assertion patterns, HTML report hợp lệ — **All skill quality gates passed**.
- Sẵn sàng kích hoạt trực tiếp khi quay video thực hiện `FR-17` ở Task 7.
