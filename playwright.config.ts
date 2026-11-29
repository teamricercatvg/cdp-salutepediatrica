import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  use: {
    baseURL: 'http://127.0.0.1:3301',
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3301',
    url: 'http://127.0.0.1:3301',
  },
});
