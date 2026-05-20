// =============================================================
// pages/CartPage.js
// =============================================================
// Page Object for the Shopping Cart page (/cart.html).
// This page shows all items added to the cart and allows:
//   - Removing individual items
//   - Continuing to browse (back to products)
//   - Proceeding to checkout
// =============================================================

class CartPage {

  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // -------------------------------------------------------
    // LOCATORS
    // -------------------------------------------------------

    // Page title - should read "Your Cart"
    this.pageTitle = page.locator('.title');

    // All cart item containers
    this.cartItems = page.locator('.cart_item');

    // All product name elements inside the cart
    this.cartItemNames = page.locator('.inventory_item_name');

    // All price elements inside the cart
    this.cartItemPrices = page.locator('.inventory_item_price');

    // "Continue Shopping" button - goes back to /inventory.html
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');

    // "Checkout" button - goes to /checkout-step-one.html
    this.checkoutButton = page.locator('[data-test="checkout"]');

    // Cart quantity label (the number next to the item)
    this.cartQuantity = page.locator('.cart_quantity');

    // Cart badge on the icon (top right) - visible on cart page too
    this.cartBadge = page.locator('.shopping_cart_badge');
  }

  // -------------------------------------------------------
  // METHODS
  // -------------------------------------------------------

  /**
   * Returns the cart page title text.
   * Expected value: "Your Cart"
   *
   * @returns {Promise<string|null>}
   */
  async getPageTitle() {
    return await this.pageTitle.textContent();
  }

  /**
   * Returns the number of cart item rows currently shown.
   * .count() returns the number of matched elements as a number.
   *
   * @returns {Promise<number>}
   */
  async getCartItemCount() {
    return await this.cartItems.count();
  }

  /**
   * Returns an array of all item names in the cart.
   *
   * @returns {Promise<string[]>}
   */
  async getCartItemNames() {
    return await this.cartItemNames.allTextContents();
  }

  /**
   * Returns an array of all item prices in the cart.
   *
   * @returns {Promise<string[]>}
   */
  async getCartItemPrices() {
    return await this.cartItemPrices.allTextContents();
  }

  /**
   * Removes a specific item from the cart by its product name.
   *
   * Strategy: same .filter() + scoped locator pattern as InventoryPage.
   * The Remove button in the cart has data-test="remove-sauce-labs-backpack"
   * so we just target the button inside the filtered container.
   *
   * @param {string} productName
   */
  async removeItem(productName) {
    const cartItem = this.page.locator('.cart_item').filter({ hasText: productName });
    await cartItem.locator('button').click();
  }

  /**
   * Checks whether a specific product is in the cart.
   * Uses .count() to see how many elements match.
   * Returns true if at least one match exists.
   *
   * @param {string} productName
   * @returns {Promise<boolean>}
   */
  async isItemInCart(productName) {
    const count = await this.page
      .locator('.inventory_item_name')
      .filter({ hasText: productName })
      .count();
    return count > 0;
  }

  /**
   * Clicks "Continue Shopping" and waits for navigation back to inventory.
   */
  async continueShopping() {
    await this.continueShoppingButton.click();
    await this.page.waitForURL('**/inventory.html');
  }

  /**
   * Clicks the "Checkout" button to proceed to checkout step 1.
   */
  async proceedToCheckout() {
    await this.checkoutButton.click();
    await this.page.waitForURL('**/checkout-step-one.html');
  }

  /**
   * Returns the text of the cart badge (item count).
   * Returns "0" if the badge is not visible.
   *
   * @returns {Promise<string>}
   */
  async getCartBadgeCount() {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return '0';
    return await this.cartBadge.textContent();
  }

}

module.exports = { CartPage };
