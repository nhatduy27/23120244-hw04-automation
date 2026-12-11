---
name: eshop-playwright-automation
description: >-
  End-to-end Playwright automation workflow for EShop SUT features. Use when asked
  to analyze an EShop feature specification and UI/backend source, generate >= 12
  data-driven JSON test cases, create Page Objects and Playwright specs with
  multi-browser isolation, run across Chromium/Firefox/WebKit with Run-by HTML
  reporting, and perform human-review quality checks.
---

# EShop Playwright Automation Skill

Follow these 5 disciplined steps to automate any EShop SUT feature (`FR-*`) with data-driven tests, Page Object Models (POM), multi-browser execution, and traceable human review.

## Step 1: Analyze Spec and SUT Source Code

1. Read the target feature requirements and security rules (`SEC-*`) in [docs/hw04_automation_testing.md](../../../docs/hw04_automation_testing.md) and [eshop-sut/api_specification.md](../../../eshop-sut/api_specification.md).
2. Read the actual frontend JSX and backend route handlers (`eshop-sut/frontend-web/src/...`, `eshop-sut/frontend-admin/src/App.jsx`, `eshop-sut/backend/server.js`) to gather:
   - Exact input placeholders, headings, table column indexes, and button labels.
   - Native `window.alert()` / `confirm()` dialog calls (synchronous client checks vs async API responses).
   - Backend endpoint paths, auth middleware, and DB persistence behavior.
3. Consult [references/sut-conventions.md](./references/sut-conventions.md) for EShop-specific patterns (`localStorage` token keys, Vite `127.0.0.1` binding, DB reset behavior).

## Step 2: Author External Test Data (`data/<feature>.json`)

1. Create `data/<feature>.json` modeled on [resources/data-template.json](./resources/data-template.json).
2. Include at least **12 test cases** combining `positive`, `negative`, and `edge` cases (including boundary inputs and authorization checks).
3. Never hardcode inline test-case arrays or expected payloads inside `.spec.js` files.

## Step 3: Implement POM, Helpers, and Spec (`pages/`, `utils/`, `tests/`)

1. Add reusable API setup/cleanup helpers in `utils/apiHelper.js` (e.g., `uniqueSuffix()`, `loginAdmin()`, resource creation/deletion).
2. Create Page Object class(es) in `pages/` following EShop locator and synchronization rules:
   - **No fragile `getByLabel` without `for`/`id`:** Scope inputs inside form/container divs or use `getByPlaceholder`.
   - **Exact row & button matching:** Match table IDs/codes with anchored regex `^...$` and pass `{ exact: true }` to `getByRole('button', ...)`.
   - **No synchronous `alert()` deadlock:** Register `page.waitForEvent('dialog', { timeout: 5000 }).then(async (d) => { const msg = d.message(); await d.accept(); return msg; })` **before** calling `.click()`.
   - **Zero `waitForTimeout`:** Synchronize async updates via `Promise.all([page.waitForResponse(...), action])` and auto-retrying assertions.
   - **Cross-browser isolation:** Generate unique identifiers per test run with `uniqueSuffix()` and clean up created records in `finally`.
3. Create `tests/<feature>.spec.js` based on [resources/spec-template.js](./resources/spec-template.js):
   - Use at least **3 distinct assertion patterns** (element state/count, text/value/class/attribute, URL, dialog message, API status/JSON body).
   - Assert **against the specification**, not buggy SUT behavior; use `expect.soft(...)` when validating both UI and API layers in one test.
4. Commit the initial AI-generated `.spec.js` before review refinements to preserve diff history (`git diff`).

## Step 4: Execute Multi-Browser Suite and Validate Outputs

1. Run across all 3 browsers (`chromium`, `firefox`, `webkit`):
   ```bash
   node scripts/run_tests.js tests/<feature>.spec.js
   ```
2. Verify static quality and HTML report metadata (`Run by: 23120244` + ISO timestamp) using the validator script:
   ```bash
   node .agents/skills/eshop-playwright-automation/scripts/validate_skill_outputs.js tests/<feature>.spec.js data/<feature>.json
   ```
3. Run the full suite after all fixes to produce the unified HTML report in `playwright-report/index.html`.

## Step 5: Human Review Checklist and AI Audit Log

1. Audit the generated POMs and spec against [references/review-checklist.md](./references/review-checklist.md).
2. Fix any locator collisions, dialog races, weak assertions, or missing edge cases, then commit the refined `.spec.js`.
3. Append the AI interaction record (AI Tool, ISO Date & Time, Prompt, AI Output) to `reports/ai-audit-report.md` and record genuine SUT defects in the Bug Report / GitHub Issues.
