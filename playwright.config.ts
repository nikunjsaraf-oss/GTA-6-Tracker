import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const SYSTEM_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const hasSystemChrome = existsSync(SYSTEM_CHROME);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4199',
    trace: 'on-first-retry',
    serviceWorkers: 'block', // SW update-reload destroys execution context in tests
    viewport: { width: 390, height: 844 },
  },
  projects: [
    {
      name: 'chromium-mobile',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 390, height: 844 },
        launchOptions: hasSystemChrome && !process.env.CI ? { executablePath: SYSTEM_CHROME } : undefined,
      },
    },
    {
      name: 'webkit-mobile',
      use: { ...devices['iPhone 14'] },
    },
    {
      name: 'firefox-mobile',
      use: { viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: 'npx vite preview --port 4199 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4199',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
