# Human Review Checklist (AI-Generated Playwright Scripts)

Use this checklist before finalizing any AI-generated POM or `.spec.js` file:

## 1. Data-Driven & Coverage
- [ ] All test inputs and expected outcomes live in `data/<feature>.json` (no inline test-case arrays in `.spec.js`).
- [ ] Total test cases >= 12, covering `positive`, `negative`, and `edge` scenarios (boundaries, invalid types, duplicates, authorization/security).

## 2. Locators & Synchronization
- [ ] No `getByLabel(...)` on inputs whose JSX `<label>` lacks `for`/`id` attributes.
- [ ] Table row selectors anchor numeric/string identifiers (`new RegExp('^' + id + '$')`) to avoid substring collisions (`#1` matching `#10`).
- [ ] Button locators pass `{ exact: true }` when substrings overlap (e.g., `"Hủy"` vs `"Hủy đơn"`, `"Xác nhận"`).
- [ ] Zero `page.waitForTimeout(...)` calls; network mutations awaited via `waitForResponse(...)`.
- [ ] Synchronous and asynchronous `window.alert()` / `confirm()` dialogs handled via pre-attached `waitForEvent('dialog').then(accept)`.

## 3. Isolation & Assertions
- [ ] Each test creates isolated data (`uniqueSuffix()`) or cleans up in `finally` so `chromium`, `firefox`, and `webkit` never collide.
- [ ] At least 3 distinct assertion patterns used (visibility/count, text/value/class/attr, URL, dialog text, API status/JSON body).
- [ ] Assertions validate the **official specification**, not buggy SUT behavior; multi-layer tests (UI + API) use `expect.soft(...)` so both layers are checked.

## 4. Reporting & Audit
- [ ] Run across `chromium`, `firefox`, and `webkit` via `node scripts/run_tests.js`.
- [ ] HTML report (`playwright-report/index.html`) displays `"Run by: 23120244"` + ISO timestamp.
- [ ] Initial AI draft committed before human-review fixes (`git diff` available for demo & gap analysis).
- [ ] Interaction logged in `reports/ai-audit-report.md` and SUT bugs documented for Bug Report / GitHub Issues.
