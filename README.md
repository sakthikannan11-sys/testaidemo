# TestAIdemo

A captcha-free e-commerce sandbox for practicing UI, API, and end-to-end automation with Playwright, Cypress, or Selenium.

The storefront is deterministic until you opt into chaos from the QA control panel. Every interactive control exposes a stable `data-testid`. Money in the API is integer cents so assertions do not depend on floating point.

## Live demo

[https://testaidemo.vercel.app/](https://testaidemo.vercel.app/)

## Quick start

```bash
npm install
npm run dev
```

Node.js 20 or newer is required. No environment variables are required. The local server listens on port 3000. Use the live demo above when you do not need a local copy.

Click **Reset** in the header (`data-testid="reset-app-state-btn"`) between suites. It clears the session, cart, wishlist, orders, inventory flags, and QA toggles, restores catalog stock to the seed counts, then reloads the home page. Wait until `document.body.dataset.appReady === "true"` before asserting cart or persona state.

## Test credentials

Every persona uses the password `secret_sauce`.

| Username | What changes |
| --- | --- |
| `standard_user` | Normal storefront. Token `ta_standard_user`. |
| `locked_out_user` | Correct password returns HTTP 403 and the banner "Sorry, this user has been locked out." No token is issued. |
| `problem_user` | Product images 404 and cards, prices, and the cart button are intentionally misaligned. Token `ta_problem_user`. |
| `performance_glitch_user` | Adds 3000ms to mock API calls and shows `page-loading-indicator` for 3000ms on each navigation. Token `ta_performance_glitch_user`. |
| `admin_user` | The only persona that can open the Admin page and change stock. Token `ta_admin_user`. |

A wrong password for any username, including `locked_out_user`, returns HTTP 401 and "Username and password do not match."

Quick-login buttons submit immediately:

- `quick-login-standard_user`
- `quick-login-locked_out_user`
- `quick-login-problem_user`
- `quick-login-performance_glitch_user`
- `quick-login-admin_user`

`GET /api/personas` returns the same usernames, summaries, and tokens.

## Promo codes

Apply codes in the cart. Matching is case-insensitive.

| Code | Result |
| --- | --- |
| `SAVE10` | 10% off the subtotal. Success text: `SAVE10 applied — 10% off`. |
| `EXPIRED` | HTTP 400, code `PROMO_EXPIRED`. Message: `Promo code EXPIRED is no longer valid.` |
| anything else | HTTP 400, code `PROMO_UNKNOWN`. Message: `Promo code {CODE} is not recognized.` |
| empty | Client and API message: `Enter a promo code.` |

## Cards and sample address

| Card | Result |
| --- | --- |
| `4242424242424242` | Visa success. Use expiry `12/30` and CVV `123`. |
| `4000000000000002` | Luhn-valid card that is declined. Message: `Your card was declined.` |
| `4242424242424241` | Fails the Luhn check. Message: `Enter a valid 16-digit card number.` |

Sample shipping address that passes validation:

```text
Ada Lovelace
ada@example.com
5551234567
123 Market Street
Suite 4
San Francisco
CA
94105
US
```

Shipping rules:

- Full name, card name, and city: 2–80 characters, letters with spaces, apostrophes, periods, and hyphens.
- Email: a normal `name@domain.tld` address.
- Phone: 10–15 digits. Formatting is stripped.
- Address line 1: 5–120 characters. Line 2 is optional.
- State or region: 2–40 letters, numbers, spaces, apostrophes, periods, or hyphens.
- Postal code: 3–12 letters, numbers, spaces, or hyphens.
- Country: `US`, `CA`, `GB`, `IN`, or `AU`.
- Expiry: `MM/YY`, and the card must be valid through the end of that month.
- CVV: 3 or 4 digits.

Checkout and orders require a signed-in persona. An empty cart on `/checkout` shows `checkout-empty`.

## Pricing

All API money fields look like `{ "cents": 19999, "amount": "199.99" }`. The UI formats cents as USD (`$199.99`).

- Discount for `SAVE10` is `Math.round(subtotalCents * 0.1)`.
- Shipping is `$5.99` (599 cents). It is free when the subtotal is `$75.00` or more, and `$0.00` when the cart is empty.
- Tax is `Math.round((subtotal - discount + shipping) * 0.08)`.
- Total is subtotal − discount + shipping + tax.

One Aura Wireless Headphones (`wireless-headphones`, 19999 cents), no promo:

| | Cents | UI |
| --- | --- | --- |
| Subtotal | 19999 | $199.99 |
| Shipping | 0 | $0.00 |
| Tax | 1600 | $16.00 |
| Total | 21599 | $215.99 |

The same item with `SAVE10`:

| | Cents | UI |
| --- | --- | --- |
| Discount | 2000 | $20.00 |
| Tax | 1440 | $14.40 |
| Total | 19439 | $194.39 |

## Catalog

Twenty products. Slugs are the stable part of product test ids.

| Slug | Title | Price | Stock | Category |
| --- | --- | --- | --- | --- |
| `wireless-headphones` | Aura Wireless Headphones | $199.99 | 42 | electronics |
| `mechanical-keyboard` | Northbeam Mechanical Keyboard | $149.99 | 15 | electronics |
| `smart-watch` | Pulse Smart Watch | $299.99 | 8 | electronics |
| `hd-webcam` | Lumen HD Webcam | $69.99 | 33 | electronics |
| `power-bank` | Fieldline Power Bank | $59.99 | 120 | electronics |
| `bluetooth-speaker` | Halo Bluetooth Speaker | $159.99 | 0 | electronics |
| `wireless-mouse` | Drift Wireless Mouse | $39.99 | 54 | electronics |
| `usb-c-hub` | Harbor USB-C Hub | $49.99 | 22 | electronics |
| `merino-hoodie` | Men's Merino Hoodie | $89.00 | 18 | apparel |
| `canvas-tote` | Market Canvas Tote | $28.00 | 40 | apparel |
| `running-shoes` | Tempo Running Shoes | $120.00 | 12 | apparel |
| `linen-shirt` | Shore Linen Shirt | $65.00 | 4 | apparel |
| `testing-javascript` | Testing JavaScript Applications | $44.00 | 26 | books |
| `playwright-in-practice` | Playwright in Practice | $39.00 | 19 | books |
| `design-systems-handbook` | Design Systems Handbook | $36.00 | 3 | books |
| `api-testing-patterns` | API Testing Patterns | $42.00 | 11 | books |
| `ceramic-pour-over` | Kiln Ceramic Pour Over | $32.00 | 28 | home-goods |
| `linen-throw` | Harbor Linen Throw | $78.00 | 16 | home-goods |
| `trail-bottle` | Summit Trail Bottle | $34.00 | 45 | sports |
| `studio-yoga-mat` | Studio Yoga Mat | $48.00 | 21 | sports |

Stock text is `Out of stock`, `Low stock · {n} left` when 1–5 remain, or `{n} in stock`.

Search is debounced 300ms. `filters-pending` has `data-pending="true"` until the debounced request is sent. Sort values are `featured`, `price-asc`, `price-desc`, and `name-asc`. Price inputs are whole dollars from 0 to 300, inclusive. Deep link one category with `/catalog?category=electronics`.

`GET /api/products` accepts `search`, `category`, `categories` (comma-separated), `minPrice`, `maxPrice`, `sort`, `page`, `pageSize`, and `limit`. Omit `page` to return every match. The admin table asks for `page` and `pageSize=5`.

Only `admin_user` can open `/admin/inventory`. Guests are sent to login. Any other persona is sent to the catalog. The menu label is **Admin**, and that link is hidden for everyone else. Each row has an amount (default `1`) between **−** and **+**. **+** adds stock and **−** subtracts it. Stock cannot go below 0. Catalog, product pages, and checkout read the updated count. **Reset** restores the seed stock in the table above.

### `PATCH /api/admin/inventory`

Requires `Authorization: Bearer ta_admin_user`.

```json
{ "slug": "wireless-headphones", "delta": 2 }
```

`delta` is a non-zero integer. A positive value adds stock and a negative value removes it. Success is HTTP 200 with `{ "product": {}, "previous": 42, "stock": 44 }`.

| Status | Code | When |
| --- | --- | --- |
| 401 | `UNAUTHORIZED` | Missing or unknown token |
| 403 | `FORBIDDEN` | Signed in as someone other than `admin_user` |
| 400 | `INVALID_ADJUSTMENT` | Missing slug or delta |
| 400 | `INVALID_DELTA` | Delta is zero or not a whole number |
| 404 | `NOT_FOUND` | Unknown slug |
| 409 | `STOCK_BELOW_ZERO` | The change would make stock negative |
| 409 | `STOCK_ABOVE_MAX` | Stock would go above 100000 |

## Browser state

Two localStorage keys:

- `testaidemo-state-v1` — session, cart, wishlist, orders, promo, flags
- `testaidemo-qa-v1` — dynamic ids, latency, random errors

The cart and wishlist are shared in the browser. Orders are stored together and the orders page shows only the signed-in persona. Logout clears the session and leaves the cart in place.

After hydration the document body exposes:

| Attribute | Values |
| --- | --- |
| `data-app-ready` | `true` once session and QA settings have loaded |
| `data-persona` | `guest` or a persona username |
| `data-qa-dynamic-ids` | `true` or `false` |
| `data-qa-latency` | `0`, `1500`, or `4000` |
| `data-qa-random-errors` | `true` or `false` |
| `data-qa-id-seed` | `stable`, or a 6-character seed |

Persona badge text is `Persona · …` while loading, then `Persona · guest` or `Persona · standard_user`.

QA badge text is `QA · …` while loading, `QA · stable` at the defaults, or `QA` plus any of `dynamic ids`, `1500ms` / `4000ms`, and `500s`, joined with ` · `.

## QA control panel

Open it with `qa-panel-toggle`.

- `qa-dynamic-ids-toggle` randomizes DOM `id` values on navigation and when you press `qa-shuffle-ids`. `data-testid` does not change. With the toggle off, `id` matches `data-testid`. With it on, the id is `{testid}__{seed}`. The current seed is `qa-id-seed`.
- `qa-latency-0`, `qa-latency-1500`, and `qa-latency-4000` add that many milliseconds to mock API responses.
- `qa-random-errors-toggle` fails about 45% of mock API calls with HTTP 500 and code `CHAOS_500`.

`/api/health` ignores chaos headers so it stays a liveness check. Send `x-testaidemo-force-error: 1` when a test needs a guaranteed 500.

Chaos request headers:

| Header | Effect |
| --- | --- |
| `x-testaidemo-latency` | Extra delay in milliseconds, capped at 10000 |
| `x-testaidemo-persona` | `performance_glitch_user` adds 3000ms |
| `x-testaidemo-random-errors` | `1` enables the random 500s |
| `x-testaidemo-force-error` | `1` always returns 500 after the delay |
| `Authorization` | `Bearer ta_{username}` for checkout and invoices |

Responses include `x-testaidemo-delayed-ms`.

## API

### `POST /api/auth/login`

```json
{ "username": "standard_user", "password": "secret_sauce" }
```

```json
{ "username": "standard_user", "token": "ta_standard_user", "displayName": "Standard User" }
```

### `POST /api/checkout`

Requires `Authorization: Bearer ta_standard_user` (or another signed-in persona).

```json
{
  "items": [{ "slug": "wireless-headphones", "quantity": 1 }],
  "promoCode": "SAVE10",
  "shipping": {
    "fullName": "Ada Lovelace",
    "email": "ada@example.com",
    "phone": "5551234567",
    "line1": "123 Market Street",
    "line2": "Suite 4",
    "city": "San Francisco",
    "region": "CA",
    "postalCode": "94105",
    "country": "US"
  },
  "payment": {
    "cardName": "Ada Lovelace",
    "cardNumber": "4242424242424242",
    "expiry": "12/30",
    "cvv": "123"
  }
}
```

Success is HTTP 201 with `{ "order": { "id": "ORD-…", "status": "confirmed", "totals": {} } }`. The id matches `^ORD-[A-Z0-9]+$`.

| Status | Code | When |
| --- | --- | --- |
| 401 | `UNAUTHORIZED` | Missing or unknown token |
| 400 | `EMPTY_CART` | No items |
| 400 | `INVALID_QUANTITY` | Quantity is not a positive integer |
| 400 | `UNKNOWN_PRODUCT` | Slug is not in the catalog |
| 400 | `VALIDATION_ERROR` | `fields` maps each invalid input to its message |
| 402 | `CARD_DECLINED` | The declined test card |
| 409 | `INSUFFICIENT_STOCK` | Quantity is above the catalog stock |
| 500 | `CHAOS_500` | Chaos header requested a failure |

### `POST /api/invoices`

Send the stored order JSON and the bearer token. The response is `text/plain` with `Content-Disposition: attachment`.

### `POST /api/support`

Topics are `order`, `payment`, `automation`, and `other`. The message must be 10–1000 characters. Success is HTTP 201 with a `TCK-…` ticket id.

## data-testid cheat sheet

Naming convention:

- `{area}-{element}` for a single control, such as `place-order-btn`.
- `{area}-{element}-{slug}` for a repeated control, such as `add-to-cart-btn-wireless-headphones`.
- `{testid}-label` and `{testid}-error` are added for form fields. The error node exists only while that field is invalid.
- Prefer `data-testid` over `id`. Dynamic ID mode rewrites `id` only.

### Chrome

| Test id | Notes |
| --- | --- |
| `skip-to-content` | Skip link |
| `logo` | Home |
| `nav-catalog`, `nav-orders`, `nav-wishlist`, `nav-guide`, `nav-admin` | Desktop links. `nav-guide` reads Test Guide. `nav-admin` reads Admin and is present only for `admin_user` |
| `wishlist-count` | Count inside the wishlist link |
| `shop-menu`, `shop-menu-button`, `shop-menu-dropdown` | Hover or click to open. Closes after 3 seconds, or sooner when the pointer leaves |
| `shop-menu-all`, `shop-menu-electronics`, `shop-menu-apparel`, `shop-menu-books`, `shop-menu-home-goods`, `shop-menu-sports` | |
| `persona-badge` | `data-loading` is `true` until ready |
| `qa-status-badge` | See the badge strings above |
| `qa-panel-toggle` | Accessible name: Open QA control panel |
| `support-open` | |
| `reset-app-state-btn` | Accessible name: Reset app state |
| `cart-button`, `cart-count` | Cart button name is `Cart, {n} items` |
| `nav-login`, `nav-logout` | |
| `mobile-menu-toggle`, `mobile-nav` | |
| `mobile-nav-catalog`, `mobile-nav-orders`, `mobile-nav-wishlist`, `mobile-nav-guide`, `mobile-nav-admin` | |
| `mobile-nav-electronics`, `mobile-nav-apparel`, `mobile-nav-books`, `mobile-nav-home-goods`, `mobile-nav-sports`, `mobile-support-open` | |
| `toast` | `data-tone` is `success` or `error` |
| `page-loading-indicator` | Performance glitch user only |
| `footer`, `footer-catalog`, `footer-guide`, `footer-login` | |
| `auth-loading` | Shown while a guarded page redirects |

### Home, catalog, and product

| Test id | Notes |
| --- | --- |
| `hero-browse`, `hero-guide`, `hero-login` | |
| `feature-deterministic`, `feature-flows`, `feature-chaos` | |
| `featured-loading`, `featured-error`, `featured-grid` | |
| `filters-form`, `search-input`, `filters-pending` | |
| `filter-category-electronics`, `filter-category-apparel`, `filter-category-books`, `filter-category-home-goods`, `filter-category-sports` | |
| `price-min`, `price-max`, `price-min-slider`, `price-max-slider`, `sort-select` | |
| `clear-filters` | |
| `catalog-loading`, `catalog-error-banner`, `catalog-retry-btn` | |
| `results-count` | `20 products` or `1 product` |
| `catalog-empty`, `catalog-grid` | |
| `product-card-{slug}` | `data-category`, `data-availability` |
| `product-link-{slug}`, `product-image-{slug}`, `product-title-{slug}` | |
| `product-category-{slug}`, `product-price-{slug}`, `product-rating-{slug}` | Rating text is `4.6 · 128 reviews` |
| `product-stock-{slug}` | `data-stock` is the number |
| `wishlist-toggle-{slug}` | `aria-pressed` |
| `add-to-cart-btn-{slug}` | Disabled when out of stock or the cart already holds the full stock |
| `product-loading`, `product-not-found`, `product-error`, `product-retry` | |
| `product-detail`, `product-detail-title`, `product-detail-sku`, `product-detail-price` | |
| `product-detail-rating`, `product-detail-stock`, `product-detail-description` | |
| `product-qty-{slug}`, `product-stock-error`, `related-grid` | |

### Cart and checkout

| Test id | Notes |
| --- | --- |
| `cart-backdrop`, `cart-drawer`, `cart-drawer-title`, `cart-close` | |
| `cart-page-title`, `cart-empty`, `continue-shopping`, `view-cart-link` | |
| `cart-item-{slug}`, `cart-qty-{slug}`, `cart-qty-error-{slug}`, `cart-remove-{slug}` | |
| `cart-line-total-{slug}` | |
| `promo-code-input`, `promo-apply-btn`, `promo-error`, `promo-success`, `promo-remove-btn` | |
| `cart-subtotal`, `cart-discount`, `cart-shipping`, `cart-tax`, `cart-total` | |
| `checkout-link` | |
| `checkout-empty`, `checkout-steps`, `checkout-progress`, `checkout-step-label` | `data-step` is `shipping`, `payment`, `review`, or `confirmation` |
| `checkout-step-shipping`, `checkout-step-payment`, `checkout-step-review`, `checkout-step-confirmation` | `data-current` |
| `checkout-error-banner`, `checkout-sample-data`, `checkout-continue`, `checkout-back` | |
| `shipping-full-name`, `shipping-email`, `shipping-phone`, `shipping-line1`, `shipping-line2` | |
| `shipping-city`, `shipping-region`, `shipping-postal-code`, `shipping-country` | |
| `payment-test-hint`, `payment-card-name`, `payment-card-number`, `payment-expiry`, `payment-cvv` | |
| `review-full-name`, `review-address`, `review-card`, `review-promo`, `review-item-{slug}` | |
| `summary-subtotal`, `summary-discount`, `summary-shipping`, `summary-tax`, `summary-total` | |
| `place-order-btn`, `order-confirmation`, `order-id`, `order-total` | |
| `download-invoice-btn`, `invoice-error`, `confirmation-orders-link` | |

### Orders, wishlist, admin, login, QA, support

| Test id | Notes |
| --- | --- |
| `login-loading`, `login-form`, `login-username`, `login-password`, `login-submit` | |
| `login-password-hint`, `login-admin-credentials`, `login-error-banner`, `login-redirect-note` | Admin line is `Admin username: admin_user` | |
| `orders-empty`, `orders-list`, `orders-invoice-error` | |
| `order-row-{id}`, `order-link-{id}`, `order-total-{id}`, `order-invoice-{id}` | |
| `order-detail`, `order-detail-id`, `order-detail-status`, `order-detail-item-{slug}`, `order-detail-total` | |
| `order-missing`, `order-back` | |
| `wishlist-empty`, `wishlist-list`, `wishlist-item-{slug}`, `wishlist-position-{slug}` | Position text is `1`, `2`, … |
| `wishlist-up-{slug}`, `wishlist-down-{slug}`, `wishlist-remove-{slug}` | Drag a row onto another row to reorder |
| `inventory-search`, `inventory-pending`, `inventory-selected-count` | Count text is `{n} selected` |
| `inventory-flag-selected`, `inventory-clear-selection`, `inventory-clear-flags` | |
| `inventory-loading`, `inventory-error`, `inventory-retry`, `inventory-empty` | |
| `inventory-table`, `inventory-select-page`, `inventory-sort-name`, `inventory-sort-price` | Select-all applies to the current page |
| `inventory-row-{slug}`, `inventory-checkbox-{slug}`, `inventory-flag-{slug}` | Row `data-selected`; flag text is `Flagged` or `Not flagged` |
| `inventory-admin-note` | Shown on the Admin page after `admin_user` signs in |
| `inventory-stock-{slug}` | `data-stock` is the current count |
| `inventory-delta-{slug}`, `inventory-increase-{slug}`, `inventory-decrease-{slug}` | Shown only for `admin_user`. Buttons are `+` and `−`. Amount defaults to `1` |
| `inventory-stock-notice`, `inventory-adjust-error` | Success or validation message after a stock change |
| `inventory-prev`, `inventory-next`, `inventory-page`, `inventory-page-{n}` | Page text is `Page 1 of 4` |
| `qa-backdrop`, `qa-panel`, `qa-panel-title`, `qa-panel-close` | |
| `qa-dynamic-ids-toggle`, `qa-id-seed`, `qa-shuffle-ids` | |
| `qa-latency-0`, `qa-latency-1500`, `qa-latency-4000`, `qa-random-errors-toggle` | |
| `support-backdrop`, `support-modal`, `support-title`, `support-close` | Escape, the close button, or the backdrop dismisses it |
| `support-name`, `support-email`, `support-topic`, `support-message`, `support-submit` | |
| `support-error-banner`, `support-success`, `support-ticket-id` | |
| `guide-password`, `guide-persona-{username}` | |
| `guide-promo-save`, `guide-promo-expired`, `guide-card-success`, `guide-card-declined`, `guide-sample-address` | |
| `health-status`, `health-refresh`, `health-error` | |
| `not-found`, `not-found-home`, `app-error`, `app-error-reset` | |

### Iframe

`promo-iframe` loads `/widgets/promo`. Inside that frame:

- `iframe-promo-root`
- `iframe-promo-text`
- `iframe-promo-cta` posts `{ source: "testaidemo-promo", code: "SAVE10" }` to the parent

The parent shows `iframe-message` only after the iframe posts a code: `Iframe sent code SAVE10`.

## Example

`examples/playwright/checkout.spec.ts` is a starter. Install Playwright in a test project and point `baseURL` at the running app. It is not part of `npm test` for this repo.

```ts
await page.getByTestId('quick-login-standard_user').click();
await expect(page.getByTestId('persona-badge')).toHaveText('Persona · standard_user');
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
