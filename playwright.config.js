const { defineConfig, devices } = require('@playwright/test');

const STUDENT_ID = '23120244';
const runTimestamp = process.env.RUN_TIMESTAMP || (process.env.RUN_TIMESTAMP = new Date().toISOString());
const reportTitle = `EShop Automation Report — Run by: ${STUDENT_ID} | ${runTimestamp}`;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 30000,
  expect: {
    timeout: 8000,
  },
  metadata: {
    'Run by': STUDENT_ID,
    'Student ID': STUDENT_ID,
    'Executed At (ISO)': runTimestamp,
    'SUT': 'eshop-sut',
  },
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: 'playwright-report',
        open: 'never',
        title: reportTitle,
      },
    ],
  ],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: process.env.SKIP_WEBSERVER
    ? undefined
    : [
        {
          command: 'node server.js',
          cwd: './eshop-sut/backend',
          url: 'http://127.0.0.1:3000/api/products',
          reuseExistingServer: !process.env.CI,
          timeout: 30000,
        },
        {
          command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort',
          cwd: './eshop-sut/frontend-web',
          url: 'http://127.0.0.1:5173',
          reuseExistingServer: !process.env.CI,
          timeout: 60000,
        },
        {
          command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5174 --strictPort',
          cwd: './eshop-sut/frontend-admin',
          url: 'http://127.0.0.1:5174',
          reuseExistingServer: !process.env.CI,
          timeout: 60000,
        },
      ],
});
