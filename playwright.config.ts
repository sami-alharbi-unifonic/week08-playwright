import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Public demo site: run one test at a time so we do not stress it.
  fullyParallel: false,
  workers: 1,
  // A stray test.only must never silently shrink a CI run.
  forbidOnly: !!process.env.CI,
  // The site sometimes returns a "heavy load" page instead of the real one.
  // One retry absorbs that without hammering it. Retried tests show as "flaky".
  // Retries are safe: every test starts from its own user or an emptied cart.
  retries: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://automationexercise.com',
    actionTimeout: 15_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // Creates a user through the API, logs in once, saves the session.
    { name: 'setup', testMatch: /auth\.setup\.ts/, teardown: 'teardown' },
    // Deletes that user through the API after the logged in tests have run.
    { name: 'teardown', testMatch: /auth\.teardown\.ts/ },

    // Tests that start logged out. They do not need setup at all.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: [/auth\.(setup|teardown)\.ts/, /e2e-803/],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: [/auth\.(setup|teardown)\.ts/, /e2e-803/],
    },

    // Tests that reuse the saved session. Only these wait for setup.
    {
      name: 'logged-in',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /e2e-803/,
      dependencies: ['setup'],
    },
    {
      name: 'logged-in-firefox',
      use: { ...devices['Desktop Firefox'] },
      testMatch: /e2e-803/,
      dependencies: ['setup'],
    },
  ],
});
