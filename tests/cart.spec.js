// =============================================================
// tests/cart.spec.js
// =============================================================
// Test suite for Shopping Cart workflows.
// Covers: adding products, verifying cart, removing items,
// continuing shopping, and cart badge count accuracy.
// =============================================================

const { test, expect } = require('@playwright/test');
const { LoginPage }     = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage }      = require('../pages/CartPage');
const { USERS, PRODUCTS, takeScreenshot } = require('../utils/helpers');

test.describe('Shopping Cart', () => {

  let loginPage;
  let inventoryPage;
  let cartPage;

  // -------------------------------------------------------
  // BEFORE EACH: Login before every cart test
  // -------------------------------------------------------
  test.beforeEach(async ({ page }) => {
    loginPage     = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage      = new CartPage(page);

    // Every cart test starts from a logged-in state on the inventory page.
    // This is called a "test precondition".
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // Confirm we're on the inventory page before each test
    await expect(page).toHaveURL(/inventory/);
  });

  // -------------------------------------------------------
  // AFTER EACH: Screenshot on failure
  // -------------------------------------------------------
  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status === 'failed') {
      await takeScreenshot(page, `cart-FAIL-${testInfo.title.replace(/\s+/g, '-')}`);
    }
  });

  // =============================================================
  // TEST 1: Add one product to cart
  // =============================================================
  test('should add one product to cart and verify badge count', async ({ page }) => {

    // ACTION: Add the backpack to the cart
    await inventoryPage.addProductToCart(PRODUCTS.backpack);

    // ASSERTION 1: Cart badge should now show "1"
    const cartCount = await inventoryPage.getCartCount();
    expect(cartCount).toBe(1);

    await takeScreenshot(page, 'cart-one-item-added');
  });

  // =============================================================
  // TEST 2: Add multiple products to cart
  // =============================================================
  test('should add multiple products and verify badge updates', async ({ page }) => {

    // Add two products
    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.addProductToCart(PRODUCTS.bikeLight);

    // Cart badge should reflect both items
    const cartCount = await inventoryPage.getCartCount();
    expect(cartCount).toBe(2);

    await takeScreenshot(page, 'cart-two-items-added');
  });

  // =============================================================
  // TEST 3: Verify cart page contents after adding products
  // =============================================================
  test('should display correct items on the cart page', async ({ page }) => {

    // Add two specific products
    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.addProductToCart(PRODUCTS.bikeLight);

    // Navigate to cart
    await inventoryPage.goToCart();

    // ASSERTION 1: Cart page title
    const title = await cartPage.getPageTitle();
    expect(title).toBe('Your Cart');

    // ASSERTION 2: Correct number of items in cart
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(2);

    // ASSERTION 3: Both product names appear in cart
    const itemNames = await cartPage.getCartItemNames();
    expect(itemNames).toContain(PRODUCTS.backpack);
    expect(itemNames).toContain(PRODUCTS.bikeLight);

    await takeScreenshot(page, 'cart-contents-verified');
  });

  // =============================================================
  // TEST 4: Remove one item from the cart page
  // =============================================================
  test('should remove an item from the cart', async ({ page }) => {

    // Setup: add two items
    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.addProductToCart(PRODUCTS.bikeLight);
    await inventoryPage.goToCart();

    // Verify both are there first
    expect(await cartPage.getCartItemCount()).toBe(2);

    // ACTION: Remove the backpack
    await cartPage.removeItem(PRODUCTS.backpack);

    // ASSERTION 1: Only 1 item remains
    const itemCountAfter = await cartPage.getCartItemCount();
    expect(itemCountAfter).toBe(1);

    // ASSERTION 2: Backpack is gone from cart
    const backpackStillInCart = await cartPage.isItemInCart(PRODUCTS.backpack);
    expect(backpackStillInCart).toBe(false);

    // ASSERTION 3: Bike Light is still there
    const bikeLightStillInCart = await cartPage.isItemInCart(PRODUCTS.bikeLight);
    expect(bikeLightStillInCart).toBe(true);

    await takeScreenshot(page, 'cart-item-removed');
  });

  // =============================================================
  // TEST 5: Remove all items from cart - badge should disappear
  // =============================================================
  test('should hide cart badge when all items are removed', async ({ page }) => {

    // Add one item
    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.goToCart();

    // Remove the only item
    await cartPage.removeItem(PRODUCTS.backpack);

    // ASSERTION: Cart badge should no longer be visible
    // toBe(0) because getCartBadgeCount returns '0' when badge hidden
    const badgeCount = await cartPage.getCartBadgeCount();
    expect(badgeCount).toBe('0');

    // ASSERTION: Cart is empty (0 items)
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(0);

    await takeScreenshot(page, 'cart-empty');
  });

  // =============================================================
  // TEST 6: Continue shopping goes back to inventory
  // =============================================================
  test('should navigate back to inventory when Continue Shopping is clicked', async ({ page }) => {

    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.goToCart();

    // Click Continue Shopping
    await cartPage.continueShopping();

    // ASSERTION: Back on inventory page
    await expect(page).toHaveURL(/inventory/);

    // The previously added item is still in the cart (badge still shows 1)
    const cartCount = await inventoryPage.getCartCount();
    expect(cartCount).toBe(1);

    await takeScreenshot(page, 'cart-continue-shopping');
  });

  // =============================================================
  // TEST 7: Cart persists items when navigating away and back
  // =============================================================
  test('should persist cart items when navigating away and returning', async ({ page }) => {

    // Add items to cart
    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.addProductToCart(PRODUCTS.onesie);

    // Navigate to cart, then back to inventory, then back to cart
    await inventoryPage.goToCart();
    await cartPage.continueShopping();
    await inventoryPage.goToCart();

    // ASSERTION: Both items are still in the cart
    const itemCount = await cartPage.getCartItemCount();
    expect(itemCount).toBe(2);

    const itemNames = await cartPage.getCartItemNames();
    expect(itemNames).toContain(PRODUCTS.backpack);
    expect(itemNames).toContain(PRODUCTS.onesie);
  });

  // =============================================================
  // TEST 8: Product sorting - Name A to Z
  // =============================================================
  test('should sort products by name A to Z', async ({ page }) => {

    // Apply A-Z sort
    await inventoryPage.sortProducts('az');

    // Get all product names after sorting
    const productNames = await inventoryPage.getAllProductNames();

    // ASSERTION: Verify the first product name comes before the last alphabetically
    // Simple check: compare first and last element
    const firstName = productNames[0].toLowerCase();
    const lastName  = productNames[productNames.length - 1].toLowerCase();
    expect(firstName <= lastName).toBe(true);

    await takeScreenshot(page, 'sort-name-az');
  });

  // =============================================================
  // TEST 9: Product sorting - Price Low to High
  // =============================================================
  test('should sort products by price low to high', async ({ page }) => {

    await inventoryPage.sortProducts('lohi');

    const priceTexts  = await inventoryPage.getAllProductPrices();

    // Parse price strings ("$9.99") into numbers (9.99)
    const prices = priceTexts.map(p => parseFloat(p.replace('$', '')));

    // Verify prices are in ascending order
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }

    await takeScreenshot(page, 'sort-price-lohi');
  });

  // =============================================================
  // TEST 10: Proceed to checkout from cart
  // =============================================================
  test('should navigate to checkout when Checkout button is clicked', async ({ page }) => {

    await inventoryPage.addProductToCart(PRODUCTS.backpack);
    await inventoryPage.goToCart();

    // Click Checkout
    await cartPage.proceedToCheckout();

    // ASSERTION: Now on checkout step 1
    await expect(page).toHaveURL(/checkout-step-one/);

    await takeScreenshot(page, 'cart-to-checkout');
  });

});
