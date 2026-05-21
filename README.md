# Playwright E-Commerce Automation Testing

[![Playwright Tests](https://github.com/harshkharb02/Playwright-E-Commerce-Automation-Testing/actions/workflows/playwright.yml/badge.svg)](https://github.com/harshkharb02/Playwright-E-Commerce-Automation-Testing/actions/workflows/playwright.yml)

A production-quality end-to-end automation testing project built with **Playwright** and **JavaScript**, covering real-world e-commerce workflows on the [SauceDemo](https://www.saucedemo.com/) website.

---

## Project Overview

This project demonstrates the Page Object Model (POM) architecture, parallel browser execution, retry logic, HTML reporting, and screenshot capture. It is designed to be beginner-friendly while reflecting the standards expected in a professional QA engineering role.

**Website under test:** https://www.saucedemo.com/

---

## Features

- Page Object Model (POM) architecture
- Tests across Chromium, Firefox, and WebKit (Safari engine)
- Parallel test execution
- Automatic retry for flaky tests on CI
- HTML report generation
- Screenshots on test failure
- Video recording on failure
- Trace files for debugging (viewable with Playwright Trace Viewer)
- Reusable utility functions
- Environment-aware configuration (CI vs local)
- BeforeEach / AfterEach hooks for setup and teardown

---

## Technologies Used

| Tool | Version | Purpose |
|---|---|---|
| Node.js | 18+ | JavaScript runtime |
| Playwright | 1.44+ | Browser automation framework |
| JavaScript (ES6+) | - | Test language |

---

## Folder Structure

```
playwright-ecommerce-testing/
│
├── pages/
│   ├── LoginPage.js        # Login page actions and locators
│   ├── InventoryPage.js    # Product listing page
│   ├── CartPage.js         # Shopping cart page
│   └── CheckoutPage.js     # Two-step checkout flow
│
├── tests/
│   ├── login.spec.js       # Login / logout test cases
│   ├── cart.spec.js        # Cart management test cases
│   └── checkout.spec.js    # Full checkout flow test cases
│
├── utils/
│   └── helpers.js          # Reusable utilities, constants, helpers
│
├── screenshots/            # Manual screenshots saved by tests
├── test-results/           # Auto-generated: videos, traces, failure screenshots
├── playwright-report/      # Auto-generated HTML report
│
├── playwright.config.js    # Central Playwright configuration
├── package.json            # Project dependencies and npm scripts
└── README.md               # This file
```

---

## Installation Guide

### Prerequisites

Make sure you have **Node.js 18 or higher** installed.

```bash
node --version   # should be v18.x.x or higher
npm --version
```

### Step 1: Clone the repository

```bash
git clone https://github.com/your-username/playwright-ecommerce-testing.git
cd playwright-ecommerce-testing
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Install Playwright browsers

This downloads Chromium, Firefox, and WebKit browser binaries:

```bash
npx playwright install
```

To install only specific browsers:

```bash
npx playwright install chromium
npx playwright install firefox
```

---

## Running Tests

### Run all tests (all browsers, headless)

```bash
npm test
```

### Run tests in headed mode (see the browser)

```bash
npm run test:headed
```

### Run a specific browser only

```bash
npm run test:chrome
npm run test:firefox
npm run test:webkit
```

### Run a specific test file

```bash
npm run test:login
npm run test:cart
npm run test:checkout
```

### Run a specific test by name

```bash
npx playwright test -g "should login successfully"
```

### Debug mode (step through tests)

```bash
npm run test:debug
```

### Generate code with Codegen (record your actions)

```bash
npm run codegen
```

---

## Viewing Reports

### Open the HTML report after a test run

```bash
npm run report
```

This opens the Playwright HTML report in your browser. It shows:
- Pass/fail status per test
- Screenshots of failures
- Video playback of failures
- Trace viewer for step-by-step debugging

### View a trace file manually

```bash
npx playwright show-trace test-results/<trace-file>.zip
```

---

## Test Cases

### login.spec.js (7 tests)

| Test | Description |
|---|---|
| Login with valid credentials | Verifies successful redirect to /inventory.html |
| Wrong password | Checks error message content |
| Locked-out user | Verifies locked-out-specific error |
| Empty username | Form validation check |
| Empty password | Form validation check |
| Page elements visible | Structural check on login page |
| Logout | Verifies redirect back to login page |

### cart.spec.js (10 tests)

| Test | Description |
|---|---|
| Add one product | Cart badge shows 1 |
| Add multiple products | Cart badge updates correctly |
| Verify cart contents | Correct item names on cart page |
| Remove one item | Item removed, count decreases |
| Remove all items | Badge disappears |
| Continue shopping | Returns to inventory with cart intact |
| Cart persists | Items survive navigation away and back |
| Sort A-Z | First product is alphabetically before last |
| Sort price low-high | Prices are in ascending order |
| Proceed to checkout | Navigates to checkout step 1 |

### checkout.spec.js (7 tests)

| Test | Description |
|---|---|
| Full checkout flow | Login, add, checkout, confirm order |
| Missing first name | Validation error shown |
| Missing last name | Validation error shown |
| Missing postal code | Validation error shown |
| Cancel checkout | Returns to cart with items intact |
| Multi-item totals | Both items shown on summary |
| Back Home after order | Returns to inventory, cart is empty |

---

## Configuration Options

Edit `playwright.config.js` to change:

| Setting | Default | Options |
|---|---|---|
| `retries` | 0 (local), 2 (CI) | Any integer |
| `workers` | Auto | Any integer |
| `headless` | true | true / false |
| `screenshot` | on failure | always / never / only-on-failure |
| `video` | on failure | on / off / retain-on-failure |

---

## Screenshots Section

Screenshots are saved to `/screenshots` (manual) and `/test-results` (automatic on failure).

Example screenshot filenames:
- `login-success-2024-01-15T10-30-00.png`
- `cart-FAIL-should-remove-an-item-from-the-cart-2024-01-15T10-31-00.png`

---

## Live CI/CD and Reports

This project runs automatically on GitHub Actions whenever you push to `main` or open a pull request.

**After you push these workflow files:**

1. Push to GitHub: `git push origin main`
2. In your repo on GitHub, go to **Settings → Pages** and set **Source** to **GitHub Actions** (if not already enabled).
3. After the first successful run on `main`, the latest HTML report is published at:
   `https://harshkharb02.github.io/Playwright-E-Commerce-Automation-Testing/`
4. Download reports from any run via **Actions → Playwright Tests → Artifacts**.

The site under test ([SauceDemo](https://www.saucedemo.com/)) is already live on the public internet; this repo automates and publishes test results against it.

---

## Future Improvements

- Add API-level test setup to seed cart items without UI interactions
- Add data-driven tests using CSV or JSON test data files
- Add accessibility testing with `@axe-core/playwright`
- Add visual regression testing with `pixelmatch`
- Add Allure reporting for richer dashboards
- Parameterise tests with multiple user types (problem_user, performance_glitch_user)
- Add test tags (`@smoke`, `@regression`) for filtered runs

---

## Interview Learning Outcomes

Working through this project teaches you:

1. **Page Object Model** - Why separating locators from test logic matters and how to structure it
2. **Playwright locators** - CSS selectors, `data-test` attributes, `.filter()`, and chaining
3. **Assertions** - `expect().toHaveURL()`, `.toBeVisible()`, `.toHaveText()` and the difference between web-first and value assertions
4. **Hooks** - `beforeEach` / `afterEach` for DRY test setup
5. **Parallel execution** - How `fullyParallel: true` and `workers` interact
6. **Retry logic** - When to retry and why retrying locally can hide real bugs
7. **Reporting** - How to generate and share HTML reports for stakeholders
8. **CI awareness** - How `process.env.CI` changes test behaviour in pipelines

---

## Valid Login Credentials

```
Username: standard_user
Password: secret_sauce
```

Other test users available on SauceDemo:
- `locked_out_user` - simulates a blocked account
- `problem_user` - simulates a broken UI user
- `performance_glitch_user` - simulates slow network response

---

## License

MIT
