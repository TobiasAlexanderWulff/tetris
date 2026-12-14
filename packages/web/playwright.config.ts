import { defineConfig } from '@playwright/test';

/** Keep the production preview and the development-only reference scene separate. */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  outputDir: '../../output/playwright/browser-check',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4179',
    browserName: 'chromium',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'pnpm exec vite preview --host 127.0.0.1 --port 4179 --strictPort',
      url: 'http://127.0.0.1:4179',
      reuseExistingServer: false,
    },
    {
      command: 'pnpm exec vite --host 127.0.0.1 --port 4180 --strictPort',
      url: 'http://127.0.0.1:4180/src/test/roof.html',
      reuseExistingServer: false,
    },
  ],
});
