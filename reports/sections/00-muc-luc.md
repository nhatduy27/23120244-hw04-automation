## MỤC LỤC TỔNG QUAN

- [**1. TỔNG QUAN, MÔI TRƯỜNG SUT & KHUNG PLAYWRIGHT (TASK 1–2)**](#1-tong-quan-moi-truong-sut-khung-playwright-task-1-2)
  - [1.1. Phạm vi tính năng lựa chọn](#1-1-pham-vi-tinh-nang-lua-chon)
  - [1.2. Task 1 — Cài đặt & kiểm chứng hệ thống `eshop-sut`](#1-2-task-1-cai-dat-kiem-chung-he-thong-eshop-sut)
  - [1.3. Task 2 — Cấu trúc Git, Playwright Multi-Browser & Chống gian lận](#1-3-task-2-cau-truc-git-playwright-multi-browser-chong-gian-lan)
- [**2. THIẾT KẾ TEST CASE & DỮ LIỆU TÁCH RỜI (TASK 3)**](#2-thiet-ke-test-case-du-lieu-tach-roi-task-3)
  - [2.1. Danh sách Test Cases FR-04 (`data/fr04-profile.json`)](#2-1-danh-sach-test-cases-fr-04-data-fr04-profile-json)
  - [2.2. Danh sách Test Cases FR-10 (`data/fr10-order-state.json`)](#2-2-danh-sach-test-cases-fr-10-data-fr10-order-state-json)
  - [2.3. Assertion Patterns sử dụng](#2-3-assertion-patterns-su-dung)
- [**3. TỰ ĐỘNG HÓA & HUMAN REVIEW — FEATURE A: FR-04 (TASK 4)**](#3-tu-dong-hoa-human-review-feature-a-fr-04-task-4)
  - [3.1. Tiến trình AI từng bước & Lịch sử Commit](#3-1-tien-trinh-ai-tung-buoc-lich-su-commit)
  - [3.2. Phân tích lỗi AI sinh ra & Cách khắc phục (Gap Analysis)](#3-2-phan-tich-loi-ai-sinh-ra-cach-khac-phuc-gap-analysis)
  - [3.3. Kết quả chạy 3 trình duyệt & Lỗi thật của SUT (`FR-04`)](#3-3-ket-qua-chay-3-trinh-duyet-loi-that-cua-sut-fr-04)
- [**4. TỰ ĐỘNG HÓA & HUMAN REVIEW — FEATURE B: FR-10 (TASK 5)**](#4-tu-dong-hoa-human-review-feature-b-fr-10-task-5)
  - [4.1. Tiến trình AI từng bước & Lịch sử Commit](#4-1-tien-trinh-ai-tung-buoc-lich-su-commit)
  - [4.2. Phân tích lỗi AI sinh ra & Cách khắc phục (Gap Analysis)](#4-2-phan-tich-loi-ai-sinh-ra-cach-khac-phuc-gap-analysis)
  - [4.3. Kết quả chạy 3 trình duyệt & Lỗi thật của SUT (`FR-10`)](#4-3-ket-qua-chay-3-trinh-duyet-loi-that-cua-sut-fr-10)
- [**5. TỔNG HỢP KẾT QUẢ CHẠY SUITE, GIT LOG & PHỤ LỤC**](#5-tong-hop-ket-qua-chay-suite-git-log-phu-luc)
  - [5.1. Tổng hợp thực thi đa trình duyệt (Unified Run)](#5-1-tong-hop-thuc-thi-da-trinh-duyet-unified-run)
  - [5.2. Lịch sử Git Commits (Tính đến hết Task 5)](#5-2-lich-su-git-commits-tinh-den-het-task-5)
  - [5.3. Nhật ký AI & Các hạng mục tiếp theo (Task 6–10)](#5-3-nhat-ky-ai-cac-hang-muc-tiep-theo-task-6-10)

<div style="page-break-after: always; break-after: page;"></div>
