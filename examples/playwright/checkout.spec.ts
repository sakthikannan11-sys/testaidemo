import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('reset-app-state-btn').click();
  await page.waitForURL('/');
  await page.waitForFunction(() => document.body.dataset.appReady === 'true');
});

test('standard user can discover a product and check out', async ({ page }) => {
  await page.getByTestId('nav-catalog').click();
  await expect(page.getByTestId('results-count')).toHaveText('16 products');

  await page.getByTestId('search-input').fill('hoodie');
  await expect(page.getByTestId('filters-pending')).toHaveAttribute('data-pending', 'false');
  await expect(page.getByTestId('results-count')).toHaveText('1 product');
  await page.getByTestId('add-to-cart-btn-merino-hoodie').click();
  await expect(page.getByTestId('toast')).toHaveText('Added Men\'s Merino Hoodie to cart');

  await page.getByTestId('cart-button').click();
  await page.getByTestId('promo-code-input').fill('SAVE10');
  await page.getByTestId('promo-apply-btn').click();
  await expect(page.getByTestId('promo-success')).toContainText('SAVE10 applied');
  await page.getByTestId('checkout-link').click();

  await page.getByTestId('quick-login-standard_user').click();
  await expect(page.getByTestId('persona-badge')).toHaveText('Persona · standard_user');

  await page.getByTestId('shipping-full-name').fill('Ada Lovelace');
  await page.getByTestId('shipping-email').fill('ada@example.com');
  await page.getByTestId('shipping-phone').fill('5551234567');
  await page.getByTestId('shipping-line1').fill('123 Market Street');
  await page.getByTestId('shipping-line2').fill('Suite 4');
  await page.getByTestId('shipping-city').fill('San Francisco');
  await page.getByTestId('shipping-region').fill('CA');
  await page.getByTestId('shipping-postal-code').fill('94105');
  await page.getByTestId('shipping-country').selectOption('US');
  await page.getByTestId('checkout-continue').click();

  await page.getByTestId('payment-card-name').fill('Ada Lovelace');
  await page.getByTestId('payment-card-number').fill('4242424242424242');
  await page.getByTestId('payment-expiry').fill('12/30');
  await page.getByTestId('payment-cvv').fill('123');
  await page.getByTestId('checkout-continue').click();

  await page.getByTestId('place-order-btn').click();
  await expect(page.getByTestId('order-id')).toHaveText(/^ORD-[A-Z0-9]+$/);
});

test('locked out user sees the error banner', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('quick-login-locked_out_user').click();
  await expect(page.getByTestId('login-error-banner')).toHaveText('Sorry, this user has been locked out.');
});
