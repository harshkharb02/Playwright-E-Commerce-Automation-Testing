// =============================================================
// pages/InventoryPage.js
// =============================================================
// Page Object for the Products / Inventory page.
// This page loads after a successful login.
// It contains: product list, sorting dropdown, cart icon, burger menu.
// =============================================================

class InventoryPage {

  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // -------------------------------------------------------
    // LOCATORS
    // -------------------------------------------------------

    // Page title - shows "Products" when you're on the inventory page
    this.pageTitle = page.locator('.title');

    // The product sort dropdown (e.g. "Name (A to Z)")
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');

    // ALL "Add to cart" buttons on the page
    // .locator() with no index returns all matching elements
    this.addToCartButtons = page.locator('[data-test^="add-to-cart"]');
    // data-test^="add-to-cart" means: any data-test attribute that STARTS WITH "add-to-cart"
    // The ^ is a CSS "starts with" selector - handles buttons like
    // "add-to-cart-sauce-labs-backpack", "add-to-cart-sauce-labs-bike-light" etc.

    // Cart icon (the shopping bag at the top right)
    this.cartIcon = page.locator('.shopping_cart_link');

    // Cart badge - the red number showing item count
    this.cartBadge = page.locator('.shopping_cart_badge');

    // Burger menu (three-line icon at top left)
    this.burgerMenu = page.locator('#react-burger-menu-btn');

    // Logout link inside the burger menu
    this.logoutLink = page.locator('#logout_sidebar_link');

    // All product name elements - used to read/verify product titles
    this.productNames = page.locator('.inventory_item_name');

    // All product price elements
    this.productPrices = page.locator('.inventory_item_price');

    // Individual "Add to cart" for specific products - built by method below
  }

  // -------------------------------------------------------
  // METHODS
  // -------------------------------------------------------

  /**
   * Returns the text of the page title element.
   * Used to verify you're on the Products page after login.
   *
   * @returns {Promise<string|null>}
   */
  async getPageTitle() {
    return await this.pageTitle.textContent();
  }

  /**
   * Adds a specific product to the cart by its exact product name.
   *
   * Strategy: find the product's container div by its name text,
   * then look for the Add to Cart button INSIDE that same container.
   *
   * .locator() chaining: page.locator(parentSelector).locator(childSelector)
   * This scopes the child search to inside the parent - very reliable.
   *
   * @param {string} productName - exact product name as shown on page
   */
  async addProductToCart(productName) {
    // Find the inventory item that contains the given product name
    const productContainer = this.page.locator('.inventory_item').filter({
      hasText: productName
    });
    // .filter({ hasText: ... }) narrows down from ALL .inventory_item divs
    // to only the one that contains the given text

    // Inside that container, click the Add to Cart button
    await productContainer.locator('button').click();
  }

  /**
   * Removes a specific product from the cart while on the inventory page.
   * After adding, the button text changes from "Add to cart" to "Remove".
   *
   * @param {string} productName
   */
  async removeProductFromInventory(productName) {
    const productContainer = this.page.locator('.inventory_item').filter({
      hasText: productName
    });
    await productContainer.locator('button').click();
  }

  /**
   * Returns the number shown on the cart badge as an integer.
   * If no items are in the cart, the badge is hidden and this returns 0.
   *
   * @returns {Promise<number>}
   */
  async getCartCount() {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;

    const countText = await this.cartBadge.textContent();
    return parseInt(countText, 10); // convert "2" string to number 2
  }

  /**
   * Clicks the cart icon to navigate to the Cart page.
   */
  async goToCart() {
    await this.cartIcon.click();
  }

  /**
   * Selects a sort option from the dropdown.
   *
   * .selectOption() works on <select> elements.
   * You can pass the visible text label OR the value attribute.
   *
   * SauceDemo sort values:
   *   'az'    => Name (A to Z)
   *   'za'    => Name (Z to A)
   *   'lohi'  => Price (low to high)
   *   'hilo'  => Price (high to low)
   *
   * @param {string} sortValue - one of 'az', 'za', 'lohi', 'hilo'
   */
  async sortProducts(sortValue) {
    await this.sortDropdown.selectOption(sortValue);
  }

  /**
   * Returns an array of all visible product names.
   * .allTextContents() gets text from every matching element at once.
   *
   * @returns {Promise<string[]>}
   */
  async getAllProductNames() {
    return await this.productNames.allTextContents();
  }

  /**
   * Returns an array of all visible product prices as strings (e.g. "$9.99").
   *
   * @returns {Promise<string[]>}
   */
  async getAllProductPrices() {
    return await this.productPrices.allTextContents();
  }

  /**
   * Opens the burger (hamburger) sidebar menu.
   */
  async openBurgerMenu() {
    await this.burgerMenu.click();
    // Wait for the sidebar to animate open before interacting
    await this.page.waitForSelector('#logout_sidebar_link', { state: 'visible' });
  }

  /**
   * Logs out by opening the menu and clicking Logout.
   * Uses waitForURL to confirm navigation back to login page.
   */
  async logout() {
    await this.openBurgerMenu();
    await this.logoutLink.click();
    // After logout, SauceDemo redirects to the root URL
    await this.page.waitForURL('/');
  }

  /**
   * Returns the price of one specific product by name.
   *
   * @param {string} productName
   * @returns {Promise<string|null>}
   */
  async getProductPrice(productName) {
    const productContainer = this.page.locator('.inventory_item').filter({
      hasText: productName
    });
    return await productContainer.locator('.inventory_item_price').textContent();
  }
}

module.exports = { InventoryPage };
