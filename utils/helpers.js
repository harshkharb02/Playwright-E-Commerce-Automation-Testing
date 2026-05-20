// =============================================================
// utils/helpers.js
// =============================================================
// Reusable helper functions used across multiple test files.
// Keeping utilities here avoids copy-pasting the same logic
// into every spec file. Import what you need per test file.
// =============================================================

const path = require('path');
const fs   = require('fs');

// -------------------------------------------------------
// CONSTANTS
// Centralise test credentials and URLs in one place.
// If SauceDemo changes the password tomorrow, you update it here.
// -------------------------------------------------------
const BASE_URL = 'https://www.saucedemo.com';

const USERS = {
  standard:  { username: 'standard_user',  password: 'secret_sauce' },
  locked:    { username: 'locked_out_user', password: 'secret_sauce' },
  problem:   { username: 'problem_user',    password: 'secret_sauce' },
  performance: { username: 'performance_glitch_user', password: 'secret_sauce' },
};

// Products available on SauceDemo (used for data-driven tests)
const PRODUCTS = {
  backpack:    'Sauce Labs Backpack',
  bikeLight:   'Sauce Labs Bike Light',
  boltonJacket:'Sauce Labs Bolt T-Shirt',
  fleeceJacket:'Sauce Labs Fleece Jacket',
  onesie:      'Sauce Labs Onesie',
  testDotT:    'Test.allTheThings() T-Shirt (Red)',
};

// Sort options for the inventory dropdown
const SORT_OPTIONS = {
  nameAZ:  'az',
  nameZA:  'za',
  priceLH: 'lohi',
  priceHL: 'hilo',
};

// -------------------------------------------------------
// SCREENSHOT HELPER
// -------------------------------------------------------

/**
 * Takes a screenshot and saves it to the /screenshots folder.
 * Playwright's built-in screenshot saves to test-results/,
 * but this helper lets you save named screenshots anywhere.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} name - filename without extension (e.g. 'login-success')
 */
async function takeScreenshot(page, name) {
  // Build the screenshots folder path relative to project root
  const screenshotsDir = path.join(process.cwd(), 'screenshots');

  // Create the folder if it doesn't exist
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Add a timestamp so screenshots don't overwrite each other
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName  = `${name}-${timestamp}.png`;
  const filePath  = path.join(screenshotsDir, fileName);

  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`Screenshot saved: ${filePath}`);
}

// -------------------------------------------------------
// WAIT HELPER
// -------------------------------------------------------

/**
 * Waits for a given number of milliseconds.
 * Use sparingly - explicit waits are a code smell in Playwright.
 * Playwright's auto-waiting is almost always better.
 * Only use this when dealing with animations or third-party content.
 *
 * @param {number} ms - milliseconds to wait
 * @returns {Promise<void>}
 */
function waitMs(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// -------------------------------------------------------
// PRICE PARSER
// -------------------------------------------------------

/**
 * Converts a price string like "$29.99" into a float like 29.99.
 * Useful when you want to compare prices numerically.
 *
 * @param {string} priceStr - e.g. "$9.99"
 * @returns {number}
 */
function parsePrice(priceStr) {
  return parseFloat(priceStr.replace('$', ''));
}

// -------------------------------------------------------
// SORT VALIDATOR
// -------------------------------------------------------

/**
 * Checks whether an array of strings is sorted A-Z.
 * Used to verify the Name (A to Z) sort option works correctly.
 *
 * @param {string[]} arr
 * @returns {boolean}
 */
function isSortedAscending(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i].toLowerCase() > arr[i + 1].toLowerCase()) {
      return false;
    }
  }
  return true;
}

/**
 * Checks whether an array of strings is sorted Z-A.
 *
 * @param {string[]} arr
 * @returns {boolean}
 */
function isSortedDescending(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i].toLowerCase() < arr[i + 1].toLowerCase()) {
      return false;
    }
  }
  return true;
}

/**
 * Checks whether an array of numbers is sorted low to high.
 *
 * @param {number[]} nums
 * @returns {boolean}
 */
function isSortedLowToHigh(nums) {
  for (let i = 0; i < nums.length - 1; i++) {
    if (nums[i] > nums[i + 1]) return false;
  }
  return true;
}

// -------------------------------------------------------
// EXPORTS
// Make all constants and functions available to test files.
// -------------------------------------------------------
module.exports = {
  BASE_URL,
  USERS,
  PRODUCTS,
  SORT_OPTIONS,
  takeScreenshot,
  waitMs,
  parsePrice,
  isSortedAscending,
  isSortedDescending,
  isSortedLowToHigh,
};
