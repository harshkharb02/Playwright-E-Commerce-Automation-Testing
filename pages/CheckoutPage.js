// =============================================================
// pages/CheckoutPage.js
// =============================================================
// Page Object covering the two-step checkout flow on SauceDemo:
//   Step 1: /checkout-step-one.html  (Enter personal info)
//   Step 2: /checkout-step-two.html  (Review order summary)
//   Complete: /checkout-complete.html (Order confirmation)
// =============================================================

class CheckoutPage {

  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // -------------------------------------------------------
    // STEP 1 LOCATORS - Personal Information form
    // -------------------------------------------------------

    // First name input field
    this.firstNameInput = page.locator('[data-test="firstName"]');

    // Last name input field
    this.lastNameInput = page.locator('[data-test="lastName"]');

    // Postal/ZIP code input field
    this.postalCodeInput = page.locator('[data-test="postalCode"]');

    // "Continue" button on step 1
    this.continueButton = page.locator('[data-test="continue"]');

    // "Cancel" button - goes back to cart
    this.cancelButton = page.locator('[data-test="cancel"]');

    // Error message shown when required fields are empty
    this.errorMessage = page.locator('[data-test="error"]');

    // -------------------------------------------------------
    // STEP 2 LOCATORS - Order Summary
    // -------------------------------------------------------

    // "Finish" button on step 2
    this.finishButton = page.locator('[data-test="finish"]');

    // Item total (before tax)
    this.itemTotal = page.locator('.summary_subtotal_label');

    // Tax amount
    this.taxLabel = page.locator('.summary_tax_label');

    // Final total
    this.totalLabel = page.locator('.summary_total_label');

    // -------------------------------------------------------
    // COMPLETION PAGE LOCATORS
    // -------------------------------------------------------

    // "Thank you for your order!" header
    this.confirmationHeader = page.locator('.complete-header');

    // Confirmation sub-text
    this.confirmationText = page.locator('.complete-text');

    // "Back Home" button on confirmation page
    this.backHomeButton = page.locator('[data-test="back-to-products"]');

    // Page title (works across all checkout steps)
    this.pageTitle = page.locator('.title');
  }

  // -------------------------------------------------------
  // STEP 1 METHODS
  // -------------------------------------------------------

  /**
   * Fill out the checkout information form and continue.
   *
   * @param {string} firstName
   * @param {string} lastName
   * @param {string} postalCode
   */
  async fillCheckoutInfo(firstName, lastName, postalCode) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  /**
   * Click the Continue button on step 1.
   */
  async clickContinue() {
    await this.continueButton.click();
  }

  /**
   * Full step 1 action: fill form and continue.
   *
   * @param {string} firstName
   * @param {string} lastName
   * @param {string} postalCode
   */
  async completeStep1(firstName, lastName, postalCode) {
    await this.fillCheckoutInfo(firstName, lastName, postalCode);
    await this.clickContinue();
    await this.page.waitForURL('**/checkout-step-two.html');
  }

  /**
   * Returns the validation error message text.
   *
   * @returns {Promise<string|null>}
   */
  async getErrorMessage() {
    return await this.errorMessage.textContent();
  }

  // -------------------------------------------------------
  // STEP 2 METHODS
  // -------------------------------------------------------

  /**
   * Returns the item total text from the summary (e.g. "Item total: $39.98")
   *
   * @returns {Promise<string|null>}
   */
  async getItemTotal() {
    return await this.itemTotal.textContent();
  }

  /**
   * Returns the total amount including tax.
   *
   * @returns {Promise<string|null>}
   */
  async getTotal() {
    return await this.totalLabel.textContent();
  }

  /**
   * Click the Finish button to complete the order.
   */
  async clickFinish() {
    await this.finishButton.click();
    await this.page.waitForURL('**/checkout-complete.html');
  }

  // -------------------------------------------------------
  // COMPLETION PAGE METHODS
  // -------------------------------------------------------

  /**
   * Returns the confirmation header text.
   * Expected: "Thank you for your order!"
   *
   * @returns {Promise<string|null>}
   */
  async getConfirmationHeader() {
    return await this.confirmationHeader.textContent();
  }

  /**
   * Clicks "Back Home" to return to the inventory page.
   */
  async goBackHome() {
    await this.backHomeButton.click();
    await this.page.waitForURL('**/inventory.html');
  }

  /**
   * Returns current page title text.
   *
   * @returns {Promise<string|null>}
   */
  async getPageTitle() {
    return await this.pageTitle.textContent();
  }

}

module.exports = { CheckoutPage };
