// =============================================================
// tests/checkout.spec.js
// =============================================================
// Test suite for the full checkout flow on SauceDemo.
// Covers: form validation, order summary verification,
// completing an order, and navigating back home.
// =============================================================

const { test, expect } = require('@playwright/test');
const { LoginPage }     = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage }      = require('../pages/CartPage');
const { CheckoutPage }  = require('../pages/CheckoutPage');
const { USERS, PRODUCTS, takeScreenshot } = require('../utils/helpers');

test.describe('Checkout Flow', () => {

  let loginPage;
  let inventoryPage;
  let cartPage;
  let checkoutPage;

  // -------------------------------------------------------
  // BEFORE EACH: Login and add a product to cart as setup
  // -------------------------------------------------------
  test.beforeEach(async ({ page }) => {
    loginPage     = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage      = new CartPage(page);
    checkoutPage  = new CheckoutPage(page);

    // Login
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // Add one product and go to cart - this is the "test fixture" state
    // all checkout tests start from
    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.goToCart();

    // Proceed to checkout step 1
    await cartPage.proceedToCheckout();
  });

  // -------------------------------------------------------
  // AFTER EACH: Screenshot on failure
  // -------------------------------------------------------
  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status === 'failed') {
      await takeScreenshot(page, `checkout-FAIL-${testInfo.title.replace(/\s+/g, '-')}`);
    }
  });

  // =============================================================
  // TEST 1: Complete the full checkout flow
  // =============================================================
  test('should complete full checkout successfully', async ({ page }) => {

    // Verify we're on checkout step 1
    await expect(page).toHaveURL(/checkout-step-one/);

    // ACTION: Fill checkout information form
    await checkoutPage.fillCheckoutInfo('John', 'Doe', '10001');
    await checkoutPage.clickContinue();

    // ASSERTION: Move to step 2 - order summary
    await expect(page).toHaveURL(/checkout-step-two/);

    const step2Title = await checkoutPage.getPageTitle();
    expect(step2Title).toBe('Checkout: Overview');

    // ASSERTION: Item total should be present and contain a $ amount
    const itemTotal = await checkoutPage.getItemTotal();
    expect(itemTotal).toContain('$');

    await takeScreenshot(page, 'checkout-step2-overview');

    // ACTION: Finish the order
    await checkoutPage.clickFinish();

    // ASSERTION: Confirmation page
    await expect(page).toHaveURL(/checkout-complete/);

    const confirmHeader = await checkoutPage.getConfirmationHeader();
    expect(confirmHeader).toBe('Thank you for your order!');

    await takeScreenshot(page, 'checkout-complete');
  });

  // =============================================================
  // TEST 2: Validate empty first name shows error
  // =============================================================
  test('should show error when first name is missing', async ({ page }) => {

    // Leave first name empty
    await checkoutPage.fillCheckoutInfo('', 'Doe', '10001');
    await checkoutPage.clickContinue();

    // ASSERTION: Should stay on step 1 and show error
    await expect(page).toHaveURL(/checkout-step-one/);

    const errorMsg = await checkoutPage.getErrorMessage();
    expect(errorMsg).toContain('First Name is required');

    await takeScreenshot(page, 'checkout-missing-firstname');
  });

  // =============================================================
  // TEST 3: Validate empty last name shows error
  // =============================================================
  test('should show error when last name is missing', async ({ page }) => {

    await checkoutPage.fillCheckoutInfo('John', '', '10001');
    await checkoutPage.clickContinue();

    const errorMsg = await checkoutPage.getErrorMessage();
    expect(errorMsg).toContain('Last Name is required');
  });

  // =============================================================
  // TEST 4: Validate empty postal code shows error
  // =============================================================
  test('should show error when postal code is missing', async ({ page }) => {

    await checkoutPage.fillCheckoutInfo('John', 'Doe', '');
    await checkoutPage.clickContinue();

    const errorMsg = await checkoutPage.getErrorMessage();
    expect(errorMsg).toContain('Postal Code is required');
  });

  // =============================================================
  // TEST 5: Cancel checkout and return to cart
  // =============================================================
  test('should cancel checkout and return to cart', async ({ page }) => {

    // Click Cancel on step 1
    await page.locator('[data-test="cancel"]').click();

    // ASSERTION: Back on cart page
    await expect(page).toHaveURL(/cart/);

    // Items should still be in cart
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(1);

    await takeScreenshot(page, 'checkout-cancelled');
  });

  // =============================================================
  // TEST 6: Verify multiple items show correct totals on summary
  // =============================================================
  test('should show correct item total for multiple products', async ({ page }) => {
    // NOTE: This test adds a second product on top of the backpack
    // that was added in beforeEach.

    // Go back to inventory to add another item
    await page.goBack(); // Back to cart
    await cartPage.continueShopping(); // Back to inventory

    // Add a second item
    await inventoryPage.addProductToCart(PRODUCTS.bikeLight);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    // Fill and proceed to step 2
    await checkoutPage.completeStep1('Jane', 'Smith', '90210');

    // Both items should be listed on the summary
    const itemNames = await page.locator('.inventory_item_name').allTextContents();
    expect(itemNames).toContain(PRODUCTS.backpack);
    expect(itemNames).toContain(PRODUCTS.bikeLight);

    // Total should contain a dollar amount
    const total = await checkoutPage.getTotal();
    expect(total).toContain('$');

    await takeScreenshot(page, 'checkout-multi-item-summary');
  });

  // =============================================================
  // TEST 7: Back Home button returns to inventory after order
  // =============================================================
  test('should return to products page after clicking Back Home', async ({ page }) => {

    await checkoutPage.completeStep1('Alice', 'Walker', '20001');
    await checkoutPage.clickFinish();

    // Confirm we're on the completion page
    await expect(page).toHaveURL(/checkout-complete/);

    // Click Back Home
    await checkoutPage.goBackHome();

    // ASSERTION: Back on inventory page
    await expect(page).toHaveURL(/inventory/);

    // Cart should be empty now (order was placed)
    const cartCount = await inventoryPage.getCartCount();
    expect(cartCount).toBe(0);

    await takeScreenshot(page, 'checkout-back-home');
  });

});
