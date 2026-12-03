import { defineConfig } from '@playwright/test'
import { env } from 'node:process'

const port = env.E2E_PORT ?? '5173'
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    launchOptions: { executablePath: env.E2E_CHROME_PATH },
    viewport: env.E2E_MOBILE === 'true' ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    browserName: 'chromium',
    headless: true,
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    timeout: 30_000,
  },
})
