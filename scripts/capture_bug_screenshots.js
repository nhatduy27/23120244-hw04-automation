const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'reports', 'assets', 'bugs');
const API = 'http://127.0.0.1:3000';
const WEB = 'http://127.0.0.1:5173';
const ADM = 'http://127.0.0.1:5174';

function killTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {}
}

async function waitForUrl(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function reqJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

async function injectOneLineNote(page, noteText) {
  await page.evaluate((text) => {
    const old = document.getElementById('__bug_note_bar');
    if (old) old.remove();
    const bar = document.createElement('div');
    bar.id = '__bug_note_bar';
    bar.textContent = text;
    Object.assign(bar.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      zIndex: '2147483647',
      background: '#111827',
      color: '#ffffff',
      fontFamily: 'Segoe UI, Arial, sans-serif',
      fontSize: '14px',
      fontWeight: '600',
      padding: '8px 14px',
      lineHeight: '1.3',
      borderBottom: '2px solid #ef4444',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    });
    document.body.style.paddingTop = '40px';
    document.body.appendChild(bar);
  }, noteText);
}

async function captureApiEvidence(browser, filename, noteText, title, requestBlock, expectedText, actualText) {
  const page = await browser.newPage({ viewport: { width: 1120, height: 520 } });
  const escape = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  await page.setContent(`<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8"><style>
body { margin: 0; font-family: Consolas, "Segoe UI", monospace; background: #0f172a; color: #e2e8f0; }
.wrap { padding: 56px 28px 28px; }
h2 { margin: 0 0 14px; font-family: "Segoe UI", Arial, sans-serif; font-size: 18px; color: #f8fafc; }
.box { background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 14px 16px; margin-bottom: 12px; white-space: pre-wrap; font-size: 13px; line-height: 1.5; }
.label { font-family: "Segoe UI", Arial, sans-serif; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #94a3b8; margin-bottom: 6px; }
.bad { color: #fca5a5; }
.ok { color: #86efac; }
</style></head>
<body>
<div class="wrap">
  <h2>${escape(title)}</h2>
  <div class="box"><div class="label">Request</div>${escape(requestBlock)}</div>
  <div class="box"><div class="label ok">Expected</div>${escape(expectedText)}</div>
  <div class="box"><div class="label bad">Actual</div>${escape(actualText)}</div>
</div>
</body></html>`);
  await injectOneLineNote(page, noteText);
  await page.screenshot({ path: path.join(OUT_DIR, filename), fullPage: false });
  await page.close();
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const be = spawn('node', ['server.js'], {
    cwd: path.join(ROOT, 'eshop-sut', 'backend'),
    stdio: 'ignore',
  });
  const web = spawn(
    'node',
    ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5173', '--strictPort'],
    { cwd: path.join(ROOT, 'eshop-sut', 'frontend-web'), stdio: 'ignore' }
  );
  const adm = spawn(
    'node',
    ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5174', '--strictPort'],
    { cwd: path.join(ROOT, 'eshop-sut', 'frontend-admin'), stdio: 'ignore' }
  );

  let browser;
  try {
    await Promise.all([
      waitForUrl(`${API}/api/products`),
      waitForUrl(WEB),
      waitForUrl(ADM),
    ]);

    browser = await chromium.launch({ headless: true });

    const adminLogin = await reqJson(`${API}/api/login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@eshop.com', password: 'Admin123!' }),
    });
    const adminToken = adminLogin.body.token;

    const makeUser = async (prefix) => {
      const email = `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}@eshop.com`;
      await reqJson(`${API}/api/register`, {
        method: 'POST',
        body: JSON.stringify({ name: 'Test Bug User', email, password: 'Password123!' }),
      });
      const res = await reqJson(`${API}/api/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password: 'Password123!' }),
      });
      return { email, token: res.body.token, id: res.body.user.id };
    };

    // 1. BUG-FR04-01 (UI: Profile.jsx rejects valid 0912345678)
    {
      const u = await makeUser('bug0401');
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(WEB);
      await page.evaluate((jwt) => localStorage.setItem('token', jwt), u.token);
      await page.goto(`${WEB}/profile`);
      await page.getByRole('heading', { name: 'Hồ sơ của bạn' }).waitFor();
      const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Cập nhật' }) });
      await form.locator('div').filter({ hasText: 'Họ Tên' }).locator('input').fill('Nguyễn Văn An');
      await form.getByPlaceholder('VD: 0912345678').fill('0912345678');
      await form.getByPlaceholder('Nhập địa chỉ của bạn').fill('123 Lê Lợi, Quận 1, TP.HCM');
      let alertMsg = '';
      const dialogP = page.waitForEvent('dialog').then(async (d) => {
        alertMsg = d.message();
        await d.accept();
      });
      await form.getByRole('button', { name: 'Cập nhật' }).click();
      await dialogP;
      await injectOneLineNote(
        page,
        `BUG-FR04-01: SĐT hợp lệ 0912345678 bị từ chối — Alert: "${alertMsg}"`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR04-01.png') });
      await page.close();
    }

    // 2. BUG-FR04-02 (API: role escalation)
    {
      const u = await makeUser('bug0402');
      const putRes = await reqJson(`${API}/api/users/me`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({
          name: 'Regular User',
          phone: '0912345678',
          shipping_address: '227 Nguyễn Văn Cừ, Q5, TP.HCM',
          role: 'admin',
        }),
      });
      const after = await reqJson(`${API}/api/users/me`, {
        headers: { Authorization: `Bearer ${u.token}` },
      });
      await captureApiEvidence(
        browser,
        'BUG-FR04-02.png',
        'BUG-FR04-02: User thường tự nâng quyền role="admin" qua PUT /api/users/me (SEC-06)',
        'SEC-06 / FR-04 — Privilege Escalation via PUT /api/users/me',
        `PUT /api/users/me\nBody: {"name":"Regular User","phone":"0912345678","shipping_address":"227 Nguyễn Văn Cừ, Q5, TP.HCM","role":"admin"}`,
        `Từ chối hoặc bỏ qua trường role; GET /api/users/me vẫn trả role = "user".`,
        `PUT status: ${putRes.status} (${JSON.stringify(putRes.body)})\nGET /api/users/me -> role: "${after.body.role}"`
      );
    }

    // 3. BUG-FR04-03 (UI: whitespace-only name accepted)
    {
      const u = await makeUser('bug0403');
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(WEB);
      await page.evaluate((jwt) => localStorage.setItem('token', jwt), u.token);
      await page.goto(`${WEB}/profile`);
      await page.getByRole('heading', { name: 'Hồ sơ của bạn' }).waitFor();
      const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Cập nhật' }) });
      await form.locator('div').filter({ hasText: 'Họ Tên' }).locator('input').fill('   ');
      await form.getByPlaceholder('VD: 0912345678').fill('912345678');
      await form.getByPlaceholder('Nhập địa chỉ của bạn').fill('88 Nguyễn Thị Minh Khai, TP.HCM');
      let alertMsg = '';
      const dialogP = page.waitForEvent('dialog').then(async (d) => {
        alertMsg = d.message();
        await d.accept();
      });
      await form.getByRole('button', { name: 'Cập nhật' }).click();
      await dialogP;
      const after = await reqJson(`${API}/api/users/me`, {
        headers: { Authorization: `Bearer ${u.token}` },
      });
      await injectOneLineNote(
        page,
        `BUG-FR04-03: Chấp nhận Họ Tên toàn khoảng trắng "   " — Alert: "${alertMsg}" (DB name="${after.body.name}")`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR04-03.png') });
      await page.close();
    }

    // 4. BUG-FR04-04 (UI: Stored XSS in Header)
    {
      const u = await makeUser('bug0404');
      await reqJson(`${API}/api/users/me`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({
          name: '<img src=x onerror="window.__fr04XssTriggered=true">Tester',
          phone: '0912345678',
          shipping_address: '1 Võ Thị Sáu, Q3, TP.HCM',
        }),
      });
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(WEB);
      await page.evaluate((jwt) => localStorage.setItem('token', jwt), u.token);
      await page.goto(`${WEB}/profile`);
      await page.locator('header a[href="/profile"]').waitFor();
      await page.waitForTimeout(300);
      const xss = await page.evaluate(() => Boolean(window.__fr04XssTriggered));
      const imgs = await page.locator('header a[href="/profile"] img').count();
      await injectOneLineNote(
        page,
        `BUG-FR04-04: Stored XSS trên Header (dangerouslySetInnerHTML) — injected <img>=${imgs}, executed=${xss}`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR04-04.png') });
      await page.close();
    }

    // 5. BUG-FR10-01 (UI: User sees "Hủy đơn" on shipping order)
    {
      const u = await makeUser('bug1001');
      const ord = await reqJson(`${API}/api/checkout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({ total_amount: 800000, shipping_address: '227 Nguyễn Văn Cừ, Q5, TP.HCM' }),
      });
      await reqJson(`${API}/api/admin/orders/${ord.body.orderId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: 'confirmed' }),
      });
      await reqJson(`${API}/api/admin/orders/${ord.body.orderId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: 'shipping' }),
      });
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(WEB);
      await page.evaluate((jwt) => localStorage.setItem('token', jwt), u.token);
      await page.goto(`${WEB}/profile`);
      await page.getByRole('heading', { name: 'Lịch sử đơn hàng' }).waitFor();
      await page.locator('tbody tr').first().waitFor();
      await injectOneLineNote(
        page,
        `BUG-FR10-01: Đơn #${ord.body.orderId} đang ở trạng thái "Đang giao" (shipping) nhưng User vẫn thấy & hủy được đơn`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR10-01.png') });
      await page.close();
    }

    // 6. BUG-FR10-02 (UI: Admin shows "Đánh dấu Đã giao" on canceled order)
    {
      const u = await makeUser('bug1002');
      const ord = await reqJson(`${API}/api/checkout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({ total_amount: 900000, shipping_address: '10 Lý Tự Trọng, Q1, TP.HCM' }),
      });
      await reqJson(`${API}/api/admin/orders/${ord.body.orderId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: 'canceled' }),
      });
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(ADM);
      await page.evaluate((jwt) => localStorage.setItem('adminToken', jwt), adminToken);
      await page.reload();
      await page.locator('li', { hasText: 'Đơn hàng' }).click();
      await page.getByRole('heading', { name: 'Quản lý Đơn hàng' }).waitFor();
      await injectOneLineNote(
        page,
        `BUG-FR10-02: Đơn #${ord.body.orderId} đã ở Final State "Đã hủy" nhưng Admin vẫn có nút "Đánh dấu Đã giao"`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR10-02.png') });
      await page.close();
    }

    // 7. BUG-FR10-03 (API: regular user updates admin order status)
    {
      const u = await makeUser('bug1003');
      const ord = await reqJson(`${API}/api/checkout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({ total_amount: 290000, shipping_address: '11 Sư Vạn Hạnh, Q10, TP.HCM' }),
      });
      const res = await reqJson(`${API}/api/admin/orders/${ord.body.orderId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({ status: 'confirmed' }),
      });
      const after = await reqJson(`${API}/api/orders/${ord.body.orderId}`);
      await captureApiEvidence(
        browser,
        'BUG-FR10-03.png',
        'BUG-FR10-03: User thường gọi được PUT /api/admin/orders/:id/status (thiếu check role admin)',
        'SEC-03 / FR-12 — Missing Admin Role Check on Order Status API',
        `PUT /api/admin/orders/${ord.body.orderId}/status\nAuthorization: Bearer <user token, role="user">\nBody: {"status":"confirmed"}`,
        `HTTP 403 Forbidden; trạng thái đơn giữ nguyên "pending".`,
        `HTTP ${res.status} (${JSON.stringify(res.body)})\nOrder #${ord.body.orderId} status changed to "${after.body.status}"`
      );
    }

    // 8. BUG-FR17-01 (UI/API: duplicate coupon code SAVE10 returns 500)
    {
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(ADM);
      await page.evaluate((jwt) => localStorage.setItem('adminToken', jwt), adminToken);
      await page.reload();
      await page.locator('li', { hasText: 'Mã Giảm Giá' }).click();
      await page.getByRole('heading', { name: 'Quản lý Mã Giảm Giá' }).waitFor();
      const form = page.locator('form').filter({ has: page.getByRole('heading', { name: 'Tạo mã giảm giá mới' }) });
      await form.getByPlaceholder('Mã coupon (VD: SAVE10)').fill('SAVE10');
      await form.getByPlaceholder('Giá trị % (VD: 10)').fill('25');
      await form.getByPlaceholder('Đơn tối thiểu (₫)').fill('100000');
      await form.getByPlaceholder('Ngày hết hạn').fill('2099-12-31');
      let alertMsg = '';
      const dialogP = page.waitForEvent('dialog').then(async (d) => {
        alertMsg = d.message();
        await d.accept();
      });
      const resP = page.waitForResponse((r) => r.url().includes('/api/admin/coupons') && r.request().method() === 'POST');
      const [res] = await Promise.all([resP, form.getByRole('button', { name: 'Tạo mã', exact: true }).click()]);
      await dialogP;
      await injectOneLineNote(
        page,
        `BUG-FR17-01: Trùng mã SAVE10 trả HTTP ${res.status()} (kỳ vọng 400/409) — Alert: "${alertMsg}"`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR17-01.png') });
      await page.close();
    }

    // 9. BUG-FR17-02 (UI: invalid boundary coupon values 0, -10, -50000, max_uses=0 accepted)
    {
      const c1 = await reqJson(`${API}/api/admin/coupons`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ code: 'BUGZERO0', type: 'percent', discount_value: 0, min_order_amount: 100000, expired_at: '2099-12-31', max_uses_per_user: 1 }),
      });
      const c2 = await reqJson(`${API}/api/admin/coupons`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ code: 'BUGNEG10', type: 'fixed', discount_value: -10, min_order_amount: -50000, expired_at: '2099-12-31', max_uses_per_user: 0 }),
      });
      const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
      await page.goto(ADM);
      await page.evaluate((jwt) => localStorage.setItem('adminToken', jwt), adminToken);
      await page.reload();
      await page.locator('li', { hasText: 'Mã Giảm Giá' }).click();
      await page.getByRole('heading', { name: 'Quản lý Mã Giảm Giá' }).waitFor();
      await injectOneLineNote(
        page,
        `BUG-FR17-02: Backend & UI chấp nhận coupon sai biên (0%, -10 ₫, đơn tối thiểu -50,000 ₫, 0 lần/người) — HTTP ${c1.status}/${c2.status}`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'BUG-FR17-02.png') });
      await page.close();
    }

    // 10. BUG-FR17-03 (API: non-admin user accesses coupon admin APIs)
    {
      const u = await makeUser('bug1703');
      const g = await reqJson(`${API}/api/coupons`, { headers: { Authorization: `Bearer ${u.token}` } });
      const p = await reqJson(`${API}/api/admin/coupons`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${u.token}` },
        body: JSON.stringify({ code: 'USERCOUPON', type: 'fixed', discount_value: 50000, min_order_amount: 0, expired_at: '2099-12-31', max_uses_per_user: 1 }),
      });
      const d = await reqJson(`${API}/api/admin/coupons/${p.body.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${u.token}` },
      });
      await captureApiEvidence(
        browser,
        'BUG-FR17-03.png',
        'BUG-FR17-03: User thường gọi được GET/POST/DELETE Coupon Admin APIs (thiếu check role admin)',
        'SEC-03 / FR-12 — Missing Admin Role Check on Coupon APIs',
        `GET /api/coupons | POST /api/admin/coupons | DELETE /api/admin/coupons/${p.body.id}\nAuthorization: Bearer <user token, role="user">`,
        `Tất cả đều phải trả HTTP 403 Forbidden.`,
        `GET: ${g.status} | POST: ${p.status} (${JSON.stringify(p.body)}) | DELETE: ${d.status} (${JSON.stringify(d.body)})`
      );
    }

    // 11. BUG-FR17-04 (API: DELETE non-existent coupon returns 200)
    {
      const d = await reqJson(`${API}/api/admin/coupons/999999`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      await captureApiEvidence(
        browser,
        'BUG-FR17-04.png',
        'BUG-FR17-04: DELETE /api/admin/coupons/999999 trả HTTP 200 thay vì 404 Not Found',
        'FR-17 — Delete Non-Existent Coupon ID Returns 200',
        `DELETE /api/admin/coupons/999999\nAuthorization: Bearer <admin token>`,
        `HTTP 404 Not Found (coupon không tồn tại).`,
        `HTTP ${d.status} (${JSON.stringify(d.body)})`
      );
    }

    console.log('Captured 11 bug screenshots to reports/assets/bugs/');
  } finally {
    if (browser) await browser.close();
    killTree(be.pid);
    killTree(web.pid);
    killTree(adm.pid);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
