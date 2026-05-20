// =============================================================
// tests/login.spec.js
// =============================================================
// Test suite for all Login page scenarios.
//
// PLAYWRIGHT TEST STRUCTURE EXPLAINED:
//
// test.describe()  => Groups related tests together (like a folder).
//                     Optional but keeps reports organised.
//
// test.beforeEach() => Runs before EVERY test in the describe block.
//                      Used for setup: creating page objects, navigating.
//
// test.afterEach()  => Runs after EVERY test.
//                      Used for cleanup and taking screenshots on failure.
//
// test()           => A single test case. First arg is the test name
//                     (shown in the report), second is the async function.
//
// expect()         => Playwright's assertion library.
//                     Throws an error (fails the test) if condition not met.
// =============================================================

// Import Playwright's test and expect from the testing library
const { test, expect } = require('@playwright/test');

// Import our Page Objects (POM pattern)
const { LoginPage }     = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');

// Import test data and helpers
const { USERS, takeScreenshot } = require('../utils/helpers');

// =============================================================
// DESCRIBE BLOCK: Login Tests
// All tests inside this block share the same beforeEach / afterEach.
// =============================================================
test.describe('Login Page', () => {

  // Declare page object variables here so beforeEach can assign them
  // and individual tests can use them.
  let loginPage;
  let inventoryPage;

  // -------------------------------------------------------
  // BEFORE EACH TEST
  // -------------------------------------------------------
  test.beforeEach(async ({ page }) => {
    // { page } is destructured from Playwright's test fixtures.
    // Each test automatically gets a fresh browser page/context.

    // Initialise page objects, passing the 'page' fixture into them
    loginPage     = new LoginPage(page);
    inventoryPage = new InventoryPage(page);

    // Navigate to the login page before every test
    await loginPage.navigate();
  });

  // -------------------------------------------------------
  // AFTER EACH TEST
  // -------------------------------------------------------
  test.afterEach(async ({ page }, testInfo) => {
    // testInfo.status tells you if the test passed, failed, or timed out
    if (testInfo.status === 'failed') {
      // Take a screenshot on failure and save to /screenshots
      await takeScreenshot(page, `login-FAIL-${testInfo.title.replace(/\s+/g, '-')}`);
    }
  });

  // =============================================================
  // TEST 1: Successful login with valid credentials
  // =============================================================
  test('should login successfully with valid credentials', async ({ page }) => {

    // ACTION: Perform login using the standard user credentials
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // ASSERTION 1: URL should change to /inventory.html after login
    // expect(actual).toHaveURL(expected) is a Playwright web-first assertion.
    // It automatically retries until the URL matches OR times out.
    // This is better than checking page.url() once because it handles
    // slight navigation delays.
    await expect(page).toHaveURL(/inventory/);

    // ASSERTION 2: The page title should say "Products"
    // .toHaveText() also retries until the element contains the expected text.
    await expect(page.locator('.title')).toHaveText('Products');

    // ASSERTION 3: The cart icon should be visible (proves we're logged in)
    await expect(page.locator('.shopping_cart_link')).toBeVisible();

    // Take a success screenshot for documentation
    await takeScreenshot(page, 'login-success');
  });

  // =============================================================
  // TEST 2: Login with wrong password
  // =============================================================
  test('should show error message for incorrect password', async ({ page }) => {

    await loginPage.login('standard_user', 'wrong_password');

    // ASSERTION: Error message should be visible with correct text
    const errorMsg = await loginPage.getErrorMessage();

    // .toContain() checks for a substring inside the full error string
    expect(errorMsg).toContain('Username and password do not match');

    // Also check the element is visible (not just present in DOM)
    await expect(page.locator('[data-test="error"]')).toBeVisible();

    await takeScreenshot(page, 'login-wrong-password');
  });

  // =============================================================
  // TEST 3: Login with locked-out user
  // =============================================================
  test('should show locked out error for locked_out_user', async ({ page }) => {

    await loginPage.login(USERS.locked.username, USERS.locked.password);

    const errorMsg = await loginPage.getErrorMessage();
    expect(errorMsg).toContain('Sorry, this user has been locked out');

    await takeScreenshot(page, 'login-locked-user');
  });

  // =============================================================
  // TEST 4: Login with empty username
  // =============================================================
  test('should show validation error when username is empty', async ({ page }) => {

    // Leave username blank, only fill password
    await loginPage.enterPassword(USERS.standard.password);
    await loginPage.clickLogin();

    const errorMsg = await loginPage.getErrorMessage();
    expect(errorMsg).toContain('Username is required');
  });

  // =============================================================
  // TEST 5: Login with empty password
  // =============================================================
  test('should show validation error when password is empty', async ({ page }) => {

    await loginPage.enterUsername(USERS.standard.username);
    // Don't enter password
    await loginPage.clickLogin();

    const errorMsg = await loginPage.getErrorMessage();
    expect(errorMsg).toContain('Password is required');
  });

  // =============================================================
  // TEST 6: Login page elements are visible
  // =============================================================
  test('should display all required elements on login page', async ({ page }) => {

    // Verify each form element is present before any interaction
    await expect(page.locator('#user-name')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();

    // Check the page title / logo
    await expect(page.locator('.login_logo')).toContainText('Swag Labs');
  });

  // =============================================================
  // TEST 7: Logout and verify redirect to login page
  // =============================================================
  test('should logout successfully', async ({ page }) => {

    // First login
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(/inventory/);

    // Then logout using the InventoryPage object
    await inventoryPage.logout();

    // ASSERTION: Should be back on the login page (root URL)
    await expect(page).toHaveURL('/');

    // Login button should be visible again
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();

    await takeScreenshot(page, 'logout-success');
  });

});
