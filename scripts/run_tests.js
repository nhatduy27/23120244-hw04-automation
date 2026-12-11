const { spawn, execSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function killTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${pid} /T /F`, { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {
    // Process may already have exited
  }
}

async function waitForUrl(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status < 500) return;
    } catch {
      // Retry until ready
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const args = process.argv.slice(2);
  const runTimestamp = process.env.RUN_TIMESTAMP || new Date().toISOString();

  const be = spawn('node', ['server.js'], {
    cwd: path.join(ROOT, 'eshop-sut', 'backend'),
    stdio: 'ignore',
  });
  const web = spawn(
    'node',
    ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5173', '--strictPort'],
    {
      cwd: path.join(ROOT, 'eshop-sut', 'frontend-web'),
      stdio: 'ignore',
    }
  );
  const adm = spawn(
    'node',
    ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5174', '--strictPort'],
    {
      cwd: path.join(ROOT, 'eshop-sut', 'frontend-admin'),
      stdio: 'ignore',
    }
  );

  const cleanup = () => {
    killTree(be.pid);
    killTree(web.pid);
    killTree(adm.pid);
  };

  process.on('SIGINT', () => {
    cleanup();
    process.exit(130);
  });
  process.on('SIGTERM', () => {
    cleanup();
    process.exit(143);
  });

  try {
    await Promise.all([
      waitForUrl('http://127.0.0.1:3000/api/products'),
      waitForUrl('http://127.0.0.1:5173'),
      waitForUrl('http://127.0.0.1:5174'),
    ]);

    const pwCli = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
    const exitCode = await new Promise((resolve) => {
      const child = spawn('node', [pwCli, 'test', ...args], {
        cwd: ROOT,
        stdio: 'inherit',
        env: {
          ...process.env,
          SKIP_WEBSERVER: '1',
          RUN_TIMESTAMP: runTimestamp,
        },
      });
      child.on('exit', (code) => resolve(code ?? 1));
    });

    cleanup();
    process.exit(exitCode);
  } catch (err) {
    console.error(err);
    cleanup();
    process.exit(1);
  }
}

main();
