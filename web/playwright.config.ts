import { defineConfig, devices } from '@playwright/test'

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import 'dotenv/config'

import { base } from './tests/helpers/base'

// The helpers open the database too. One made by migrations must not be reshaped the way `pnpm dev` does it.
if (process.env.E2E_BASE_URL) process.env.PAYLOAD_MIGRATING = 'true'

const rehearsal = base.startsWith('https://localhost')

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'list',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* The local rehearsal of the live server signs its own certificate */
    ignoreHTTPSErrors: rehearsal,
    launchOptions: { args: rehearsal ? ['--ignore-certificate-errors'] : [] },

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' // installed browser, nothing to download
      },
    },
    {
      // Touch, a narrow screen and a phone browser. The panel and the search engine checks do not depend on these.
      name: 'phone',
      testMatch: /(frontend|forms)\.e2e/,
      use: { ...devices['Pixel 7'], channel: 'chrome' },
    },
  ],
  // E2E_BASE_URL means the site is already running somewhere
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: 'pnpm dev',
    reuseExistingServer: true,
    url: 'http://localhost:30000/ar',
    timeout: 240_000, // the first compile is slow on a hard disk
  },
})
