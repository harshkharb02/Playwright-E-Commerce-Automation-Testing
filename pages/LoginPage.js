// =============================================================
// pages/LoginPage.js
// =============================================================
// This is the Page Object for the SauceDemo Login Page.
//
// PAGE OBJECT MODEL (POM) EXPLAINED:
// Instead of writing locators and actions directly inside test files,
// we group everything related to a page into its own class.
// Benefits:
//   1. If the UI changes, you update ONE file, not every test.
//   2. Tests become short and readable.
//   3. Code is reusable across multiple test files.
// =============================================================

class LoginPage {

  /**
   * CONSTRUCTOR
   * Called automatically when you do: new LoginPage(page)
   * 'page' is the Playwright Page object - think of it as the browser tab.
   * We store it as this.page so every method in this class can use it.
   *
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // -------------------------------------------------------
    // LOCATORS
    // Locators tell Playwright WHERE to find elements on the page.
    //
    // page.locator() is the recommended modern way in Playwright.
    // It returns a "lazy" reference - Playwright only looks for the
    // element when you actually interact with it (.click(), .fill(), etc.)
    //
    // Types of locators used here:
    //   '#username'        => CSS ID selector  (fastest, most stable)
    //   '#password'        => CSS ID selector
    //   '[data-test="..."] => data-test attribute (best practice in teams
    //                         because it doesn't break when styles change)
    //   'text=...'         => visible text on screen
    // -------------------------------------------------------

    // Input field for username
    this.usernameInput = page.locator('#user-name');

    // Input field for password
    this.passwordInput = page.locator('#password');

    // Login button - uses the data-test attribute
    // data-test attributes are added by developers specifically for testing
    this.loginButton = page.locator('[data-test="login-button"]');

    // Error message container - appears when login fails
    this.errorMessage = page.locator('[data-test="error"]');

    // Logo text on login page - used to verify we're on the right page
    this.logoText = page.locator('.login_logo');
  }

  // -------------------------------------------------------
  // METHODS (Actions you can perform on this page)
  // All methods are async because Playwright actions return Promises.
  // We use await to pause execution until each action completes.
  // -------------------------------------------------------

  /**
   * Navigate to the SauceDemo login page.
   * page.goto() triggers a full navigation and waits for the page to load.
   * The '/' works because baseURL is set in playwright.config.js.
   */
  async navigate() {
    await this.page.goto('/');
  }

  /**
   * Fill in the username field.
   * .fill() clears any existing text first, then types the new value.
   * It's better than .type() because it's faster (no key-by-key simulation).
   *
   * @param {string} username
   */
  async enterUsername(username) {
    await this.usernameInput.fill(username);
  }

  /**
   * Fill in the password field.
   *
   * @param {string} password
   */
  async enterPassword(password) {
    await this.passwordInput.fill(password);
  }

  /**
   * Click the login button.
   * .click() waits for the element to be visible and enabled before clicking.
   */
  async clickLogin() {
    await this.loginButton.click();
  }

  /**
   * COMPOUND METHOD - does the full login in one call.
   * This is the method your tests will mostly use.
   * Good practice: keep low-level methods (enterUsername, clickLogin)
   * AND high-level compound methods like this one.
   *
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.navigate();
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  /**
   * Returns the text content of the error message element.
   * .textContent() returns the inner text as a string.
   * Used in negative test cases to verify the right error is shown.
   *
   * @returns {Promise<string|null>}
   */
  async getErrorMessage() {
    return await this.errorMessage.textContent();
  }

  /**
   * Checks whether the error message is currently visible on screen.
   * .isVisible() returns true/false without throwing if element is missing.
   *
   * @returns {Promise<boolean>}
   */
  async isErrorVisible() {
    return await this.errorMessage.isVisible();
  }

}

// Export the class so other files can import it with require()
module.exports = { LoginPage };
