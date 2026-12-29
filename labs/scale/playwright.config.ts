import { defineConfig } from '@playwright/test'

const baseURL = process.env.TEST_WEB
if (!baseURL || !/^http:\/\/127\.0\.0\.1:\d+$/.test(baseURL)) {
  throw new Error('Use npm run test:e2e to start a private test deployment')
}
export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  forbidOnly: true,
  use: {
    baseURL, trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }
  }
})
