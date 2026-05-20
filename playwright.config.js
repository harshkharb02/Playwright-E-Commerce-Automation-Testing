// =============================================================
// playwright.config.js
// =============================================================
// This is the central configuration file for Playwright.
// Every project-level setting lives here: browsers, timeouts,
// reporters, retries, base URL, and screenshot behaviour.
// Playwright reads this file automatically when you run tests.
// =============================================================

// @ts-check  <-- enables VS Code type-checking without TypeScript
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({

  // -------------------------------------------------------
  // TEST DIRECTORY
  // Tells Playwright where to look for test files.
  // It scans for files matching the testMatch pattern below.
  // -------------------------------------------------------
  testDir: './tests',

  // -------------------------------------------------------
  // PARALLEL EXECUTION
  // fullyParallel: true  => each test runs in its own worker.
  // This speeds things up significantly on multi-core machines.
  // Set to false if tests share state (e.g. same database row).
  // -------------------------------------------------------
  fullyParallel: true,

  // -------------------------------------------------------
  // FAIL ON FOCUSED TESTS
  // If someone accidentally commits a test.only() or test.skip()
  // in CI, this setting makes the whole suite fail so it gets noticed.
  // -------------------------------------------------------
  forbidOnly: !!process.env.CI,

  // -------------------------------------------------------
  // RETRY ON FAILURE
  // On CI: retry failed tests up to 2 times before marking them red.
  // Locally: 0 retries so you see failures immediately.
  // process.env.CI is set automatically by GitHub Actions / Jenkins.
  // -------------------------------------------------------
  retries: process.env.CI ? 2 : 0,

  // -------------------------------------------------------
  // WORKER COUNT
  // On CI use 1 worker to avoid race conditions.
  // Locally Playwright decides based on your CPU cores.
  // -------------------------------------------------------
  workers: process.env.CI ? 1 : undefined,

  // -------------------------------------------------------
  // REPORTERS
  // 'html'  => generates a beautiful HTML report in playwright-report/
  // 'list'  => prints test names line-by-line in the terminal
  // You can add 'dot', 'json', 'junit' etc. for CI pipelines.
  // -------------------------------------------------------
  reporter: [
    ['html', { open: 'never' }],   // open: 'never' so CI doesn't hang waiting for a browser
    ['list']                        // clean terminal output during the run
  ],

  // -------------------------------------------------------
  // SHARED SETTINGS for every test
  // These apply to all projects unless overridden per-project.
  // -------------------------------------------------------
  use: {

    // Base URL: instead of writing full URLs in tests you can
    // use relative paths like page.goto('/') and Playwright
    // prepends this automatically.
    baseURL: 'https://www.saucedemo.com',

    // How long Playwright waits for each action (click, fill, etc.)
    // before throwing a timeout error. 30 seconds is a safe default.
    actionTimeout: 30000,

    // Global test timeout: if a single test takes longer than this,
    // it fails. 60 seconds is enough for most E2E flows.
    navigationTimeout: 60000,

    // TRACING
    // 'on-first-retry' => saves a trace file only when a test fails
    // and is retried. You can open it with: npx playwright show-trace
    trace: 'on-first-retry',

    // SCREENSHOTS
    // 'only-on-failure' => saves a PNG screenshot automatically
    // whenever a test fails. Files land in test-results/.
    screenshot: 'only-on-failure',

    // VIDEO
    // 'retain-on-failure' => records a .webm video and keeps it
    // only for failing tests. Very useful for debugging flaky tests.
    video: 'retain-on-failure',

  },

  // -------------------------------------------------------
  // PROJECTS (Browser configurations)
  // Each project runs the full test suite in a different browser.
  // You can run a single project with: npx playwright test --project=chromium
  // -------------------------------------------------------
  projects: [

    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Headed mode can be forced per-project too:
        // headless: false,
      },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // -------------------------------------------------------
    // MOBILE PROJECTS (bonus: shows Playwright's device emulation)
    // Uncomment these to test on simulated mobile viewports.
    // -------------------------------------------------------
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

  ],

  // -------------------------------------------------------
  // OUTPUT FOLDER
  // All test artifacts (screenshots, videos, traces) go here.
  // This folder is gitignored by default.
  // -------------------------------------------------------
  outputDir: 'test-results/',

});
