# Week 08: Advanced Playwright

Regression coverage for the Automation Exercise training app (https://automationexercise.com).
All data is fictional. Emails use the reserved `example.test` domain and the card is a dummy test number.

## What is covered

| Ticket                           | Spec                                            | Skills                                                                                 |
| -------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| E2E-801 Registration and cleanup | `tests/e2e-801-registration.spec.ts`            | Full UI signup, log out and back in, UI delete, backend check that the account is gone |
| E2E-802 Support attachment       | `tests/e2e-802-contact-attachment.spec.ts`      | File upload with `setInputFiles`, browser `confirm()` dialog                           |
| E2E-803 Invoice download         | `tests/e2e-803-invoice-download.spec.ts`        | Saved login (`storageState`), checkout, download event, invoice content checks         |
| E2E-804 API catalog check        | `tests/e2e-804-catalog-api.spec.ts`             | `APIRequestContext`, response schema, API vs UI comparison                             |
| Network mocking (Task 3)         | `tests/network-mocking.spec.ts`                 | `page.route` to simulate a 500 error, compared with the real backend                   |
| Cart with several products       | `tests/cart.spec.ts`                            | Checks scoped to one cart row, remove one item                                         |
| Signup and login negatives       | `tests/auth-negative.spec.ts`                   | Existing email, wrong password, deleted account cannot log in                          |
| Checkout while logged out        | `tests/checkout-guard.spec.ts`                  | Proceed To Checkout asks a logged out user to log in                                   |
| Auth setup (Task 1, 2)           | `tests/setup/auth.setup.ts`, `auth.teardown.ts` | User created and deleted through the API, session saved once                           |

Ad blocking in `fixtures/base.ts` runs for every test. It is also network interception.

## How to run

```bash
npm install
npx playwright install chromium firefox

npm test                  # full suite
npm run test:smoke        # only tests tagged @smoke
npm run test:chromium     # Chromium only, about half the time
npm run report            # open the HTML report

npm run check             # typecheck + lint + format check, no browser needed
npm run format            # fix formatting
```

Run one ticket: `npx playwright test e2e-803`
Watch it in a browser: `npx playwright test e2e-803 --headed`
Run by tag: `npx playwright test --grep @api` (tags: `@smoke`, `@api`, `@mock`, `@cart`, `@auth`)

Optional: set `TEST_USER_PASSWORD` to override the default password of the throwaway test accounts. `.env` is gitignored.

## CI

`.github/workflows/ci.yml` runs on every pull request and every push to `main`:

1. `checks`: type check, ESLint, Prettier check. Fails fast, no browser.
2. `e2e`: the full Playwright suite on Chromium and Firefox. The HTML report is uploaded as the `playwright-report` artifact of the run.

## Projects

| Project             | Runs                                                             | Depends on setup            |
| ------------------- | ---------------------------------------------------------------- | --------------------------- |
| `chromium`          | 801, 802, 804, network mocking, cart, negatives, checkout guard  | No. These start logged out. |
| `firefox`           | Same as `chromium`, in Firefox                                   | No                          |
| `logged-in`         | 803                                                              | Yes                         |
| `logged-in-firefox` | 803 in Firefox                                                   | Yes                         |
| `setup`             | Creates a user through the API, logs in, saves `.auth/user.json` |                             |
| `teardown`          | Deletes that user through the API                                |                             |

`.auth/` is gitignored, so the saved session and test credentials are never committed.

## Project structure

```
api/client.ts              API helpers (createAccount, deleteAccount, verifyLogin, getProducts, getProduct)
fixtures/base.ts           test with ad blocking, page object fixtures and the tempUser fixture
fixtures/test-data.ts      typed test user, unique email generator, dummy card, file paths
fixtures/support.txt       upload fixture for E2E-802
pages/BasePage.ts          gives every page object a `header`
pages/components/          Header and CartItem components
pages/*.ts                 one page object per screen: Login, Signup, Contact, Products, ProductDetails, Cart, Checkout, Payment
tests/setup/               auth setup and teardown
tests/*.spec.ts            one spec per ticket, plus mocking, cart, auth negatives and checkout guard
.github/workflows/ci.yml   CI
```

## Design decisions

**Page objects come from fixtures.** Tests ask for `loginPage` or `cartPage` instead of calling `new LoginPage(page)`. The fixtures are test scoped: Playwright creates one only when a test asks for it, and disposes of it when that test ends. Every test gets its own instance built on its own `page`, so the same instance is never shared between two tests or two workers.

**Cart checks are scoped to one row.** `cartPage.item(name)` returns a `CartItem` for the row whose product link has exactly that name. Price, quantity, total and the delete button are looked up inside that row only. With two products in the cart, each row is checked on its own and row order does not matter. The only `.first()` is in `cartPage.empty()`, which deletes every row, so the order does not matter there either.

**One header component.** Login state, logout, delete account and the cart link live in `Header`. It is its own `header` fixture, so a test checks the header directly instead of going through `loginPage.header`. Page objects still expose it for their own use.

**One locator style.** Every locator is a `readonly` field set in the constructor. Assertions stay in the tests; page objects hold locators and actions only.

**One exception: `readBody` in `api/client.ts`.** It asserts the HTTP status inside a helper on purpose. A non 200 means the API layer itself broke, every caller wants that to fail the same way, and repeating the check in every test would add noise. The real result, `responseCode`, is still asserted in the tests.

**Same action, different layer.** E2E-801 signs up through the UI because signup is the feature under test. E2E-803 creates its user through the API because signup is not what that ticket tests. The invoice is.

**Setup as fixtures.** `tempUser` gives a test a fresh fictional user and deletes it through the API afterwards, whether the test passed, failed, or already deleted it in the UI. Cleanup accepts `200` (deleted) or `404` (already gone); any other answer adds a `warning` annotation to the report, so a leftover account on the public site is visible. The shared setup user is deleted in teardown, which asserts `200`.

**Retries are safe.** The setup user's cart is saved on the server, so every E2E-803 test empties the cart first. A failed attempt cannot leave a product behind and make the retry fail with quantity 2.

**Strict invoice checks.** The amount is matched as a whole number (500 does not match 1500), and the name comes from the setup account file, not a hard coded string.

**The dialog is proven, not assumed.** E2E-802 records the dialog in the handler and asserts it was a `confirm` asking to proceed. Without that, the test would still pass if the site stopped showing the dialog.

**No hard coded domain.** The home page URL is built from `baseURL` in the config, so switching environments is one line.

**Only tests that need a login depend on setup.** A login failure in setup cannot skip unrelated tickets.

**Test data comes from the catalog.** Cart and invoice tests read product names and prices from `/api/productsList` instead of hand typing them.

**Check the body, not only the status.** This API always returns HTTP 200, even for errors. The real result is `responseCode` inside the JSON.

**URLs are asserted.** After login, logout, signup, checkout and payment the test checks the URL, so a failure says where the user actually is.

**Gentle on a public site.** `workers: 1` and a single retry, so the suite never floods the demo service. Test emails include the worker index anyway, so raising the worker count later cannot create duplicate users.

## Week 7 review feedback applied

| Feedback                      | Change in Week 8                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| Page objects through fixtures | All page objects are fixtures in `fixtures/base.ts`                                              |
| Scope cart checks to one row  | `CartItem` component and `cartPage.item(name)`; `tests/cart.spec.ts` proves it with two products |
| Header component              | `pages/components/Header.ts`, exposed as `header` on every page object                           |
| Small commits                 | Work split into commits by topic on a branch                                                     |
| Stop committing report PDFs   | Reports are attached to the PR and uploaded by CI; `evidence/` removed                           |
| Assert the URL                | URL checks after every navigation step                                                           |
| Setup as fixtures             | `tempUser` fixture replaces `afterEach` cleanup                                                  |
| Type check                    | Strict `tsconfig.json` and `npm run typecheck`                                                   |
| One locator style             | Every locator is a `readonly` constructor field                                                  |
| Split checkout                | One page object per screen: Products, Cart, Checkout, Payment                                    |
| Tags                          | `@smoke`, `@api`, `@mock`, `@cart`                                                               |
| `test.step` in long flows     | 801 and 803 are written as steps                                                                 |
| Password from env             | `TEST_USER_PASSWORD`, with a demo default, `.env` gitignored                                     |
| Lint, format and CI           | ESLint (typescript-eslint, eslint-plugin-playwright), Prettier, GitHub Actions                   |
| Fix package.json              | ESM, description, scripts, no missing `main`                                                     |
| Branded types                 | `TestEmail` only accepts `@example.test` addresses                                               |

## Real backend vs mocks

Use the **real backend** when the test is about real behavior: does checkout work, does the invoice download, does the API return the catalog. E2E-801 to 804 and the cart tests all use the real backend because that is the point of a regression suite.

Use a **mock** when you need a state you cannot (or should not) create for real: server errors, timeouts, empty lists, rare edge cases. You cannot ask a public site to fail on purpose. `network-mocking.spec.ts` fakes a 500 on `/add_to_cart` and checks that the UI shows no confirmation and the cart stays empty. The same file has the real backend version next to it for comparison.

Use **blocking** for things that are not part of the test at all, like ads and trackers. They only add noise and flakiness.

Limit of mocking here: most pages on this site are rendered on the server. The browser never calls `/api/productsList`, so mocking that endpoint changes nothing in the UI. Only a few actions (add to cart, delete from cart, subscribe) make their own browser requests, so those are the only useful mocking targets.

## Results

| Field   | Value                                                    |
| ------- | -------------------------------------------------------- |
| Date    | 2026-12-15                                               |
| Commit  | `c872d84`                                                |
| Command | `npx playwright test`                                    |
| Machine | Windows 11, Chromium and Firefox, 1 worker               |
| Report  | HTML report attached to the pull request for this branch |

Full run: **31 passed, 1 flaky, 0 failed** in 4.4 minutes (32 tests plus teardown).

| Test                      | Result | Notes                                                                                                       |
| ------------------------- | ------ | ----------------------------------------------------------------------------------------------------------- |
| setup                     | Pass   |                                                                                                             |
| E2E-801                   | Pass   | Account created, relogin works, deleted in UI, backend returns 404 for the deleted user                     |
| E2E-802                   | Pass   | Attachment uploaded, confirm dialog proven and accepted, success notice shown                               |
| E2E-803 (2 tests)         | Pass   | One product and two products; invoice names the user and the exact total                                    |
| E2E-804 (3 tests)         | Pass   | Schema, 405 inside HTTP 200, API matches UI for product 1                                                   |
| Network mocking (2 tests) | Pass   | Real add to cart vs mocked 500                                                                              |
| Cart (2 tests)            | Pass   | "Removing one product" was flaky once in Chromium (DNS failure, passed on retry). See Failure investigation |
| Auth negatives (3 tests)  | Pass   | Existing email, wrong password, deleted account                                                             |
| Checkout guard            | Pass   | Logged out user is asked to log in                                                                          |
| teardown                  | Pass   | Asserts `200 Account deleted!`                                                                              |

Every test above ran in both Chromium and Firefox. Previous run before the review changes: 12 passed, 0 flaky (Chromium only, 10 December 2026).

**Blockers:** none. **Known environment issues:** the public site sometimes serves a "heavy load" page, and short network failures happen. See Failure investigation.

**Evidence:** the HTML report and the downloaded invoices are attached to the pull request, and every CI run uploads its report as an artifact.

## Failure investigation

**Symptom.** Three tests failed only in full runs: the setup login timed out waiting for the email field, E2E-801 stayed on `/logout` instead of reaching `/login`, and the mocking test could not find the empty cart element. Each one passed when run alone.

**Root cause.** The site returned its own "heavy load" page instead of the real page. The public demo server was overloaded, so the expected elements were never rendered. This is an environment issue, not a defect in the tests or the app.

**Changes made.**

- Only E2E-803 depends on setup, so a setup failure cannot skip unrelated tickets.
- Tests wait for what the user sees (the login form, the "Cart is empty!" text) before checking URLs.
- `retries: 1` absorbs a single overloaded response. A retried pass is reported as flaky, not hidden.
- `workers: 1` stays, so the suite never adds load of its own.

**Second example: DNS failure (15 December 2026).**

- Symptom: `cart.spec.ts` "removing one product updates only that row" failed in Chromium after 2.3 s with `getaddrinfo ENOTFOUND automationexercise.com` on the first API call. The page was never opened.
- Root cause: the local machine could not resolve the site's address for a moment. Environment failure, not a test or app defect.
- Evidence: the retry passed, the Firefox run of the same test passed, and every other test passed.
- Why `retries: 1` stays: the suite runs against a public site over the internet, so short network and "heavy load" failures happen. One retry absorbs them, and Playwright still reports the test as **flaky**, so the failure is visible, not hidden.
- Why retries are safe: every test starts from its own user or an emptied cart, so a second attempt starts clean.
- Limit: only 1 retry. A test that fails twice is a real failure and must be investigated.

**Third example: VPN certificate (21 December 2026).**

- Symptom: every test that calls the API failed in about 6 s with `self-signed certificate in certificate chain`. The browser pages themselves loaded.
- Root cause: the machine was on a VPN that inspects HTTPS traffic and signs it with its own certificate. Windows trusts that certificate, but Node does not, so `APIRequestContext` refused the connection.
- Fix: run without the VPN, or start Node with `NODE_OPTIONS=--use-system-ca` so it trusts the Windows certificate store. `ignoreHTTPSErrors` was not used, because it turns the check off instead of fixing it.

**Fourth example: heavy load on a logged in test (21 December 2026).**

- Symptom: E2E-803 "logged in user checks out and downloads the invoice" could not find "Logged in as" in the header on the first attempt.
- Root cause: the screenshot shows the site's "heavy load" page instead of the home page. Environment failure, not a test or app defect.
- Evidence: the retry loaded the same saved session and passed, and every other test passed. Reported as **flaky**, not hidden.

## Known limitations and follow ups

- The site is a shared public demo. Its data and markup can change without notice, and ads can still slip through new hosts.
- CI runs against the same public site, so a "heavy load" response can fail a CI run. Rerun the job before treating it as a regression.
- The payment page accepts any card values. This suite does not test card validation because the site does not implement it.
- Chromium and Firefox are configured. WebKit and a mobile viewport are follow ups.
- `cartPage.empty()` uses `.first()` on purpose: it deletes every row, so which row goes first does not matter. Everywhere else rows are found by product name.
- Not yet covered (medium priority from the Week 8 review): multi tab handling, a mocked empty state, contact form with an empty required field or without an attachment, `verifyLogin` API negatives, API vs UI search, pressing Back after logout.
- Not yet covered (low priority): other upload file types and sizes.

## Week 8 review feedback applied

| #   | Feedback                         | Change                                                                                    |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | Make E2E-803 safe to retry       | `cartPage.empty()` at the start of every E2E-803 test                                     |
| 2   | Tighten invoice checks           | Whole number match for the amount, name read from the setup account                       |
| 3   | Make cleanup failures visible    | `tempUser` accepts 200 or 404 and warns otherwise; teardown asserts 200                   |
| 4   | Prove the dialog was handled     | `contactPage.lastDialog`, asserted as a `confirm` asking to proceed                       |
| 5   | ProductDetails page object       | `pages/ProductDetailsPage.ts`, used by E2E-804                                            |
| 6   | Explain the API helper exception | Design decisions section and a comment in `api/client.ts`                                 |
| 7   | Dated, reproducible evidence     | Results table with date, commit, command and report link                                  |
| 8   | Small commits                    | Review changes committed one topic per commit                                             |
| 9   | Header as a fixture              | `header` fixture, used in 801, 803, setup and the negatives                               |
| 10  | HOME URL from config             | `home` fixture built from `baseURL`                                                       |
| 11  | Parallel safe emails             | Worker index in every generated email                                                     |
| 12  | Firefox coverage                 | `firefox` and `logged-in-firefox` projects                                                |
| New | High priority missing scenarios  | Existing email, wrong password, deleted account, logged out checkout, two product invoice |
