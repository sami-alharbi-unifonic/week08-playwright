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
| Auth setup (Task 1, 2)           | `tests/setup/auth.setup.ts`, `auth.teardown.ts` | User created and deleted through the API, session saved once                           |

Ad blocking in `fixtures/base.ts` runs for every test. It is also network interception.

## How to run

```bash
npm install
npx playwright install chromium

npm test                  # full suite
npm run test:smoke        # only tests tagged @smoke
npm run report            # open the HTML report

npm run check             # typecheck + lint + format check, no browser needed
npm run format            # fix formatting
```

Run one ticket: `npx playwright test e2e-803`
Watch it in a browser: `npx playwright test e2e-803 --headed`
Run by tag: `npx playwright test --grep @api` (tags: `@smoke`, `@api`, `@mock`, `@cart`)

Optional: set `TEST_USER_PASSWORD` to override the default password of the throwaway test accounts. `.env` is gitignored.

## CI

`.github/workflows/ci.yml` runs on every pull request and every push to `main`:

1. `checks`: type check, ESLint, Prettier check. Fails fast, no browser.
2. `e2e`: the full Playwright suite on Chromium. The HTML report is uploaded as the `playwright-report` artifact of the run.

## Projects

| Project     | Runs                                                             | Depends on setup            |
| ----------- | ---------------------------------------------------------------- | --------------------------- |
| `chromium`  | 801, 802, 804, network mocking, cart                             | No. These start logged out. |
| `logged-in` | 803                                                              | Yes                         |
| `setup`     | Creates a user through the API, logs in, saves `.auth/user.json` |                             |
| `teardown`  | Deletes that user through the API                                |                             |

`.auth/` is gitignored, so the saved session and test credentials are never committed.

## Project structure

```
api/client.ts              API helpers (createAccount, deleteAccount, verifyLogin, getProducts, getProduct)
fixtures/base.ts           test with ad blocking, page object fixtures and the tempUser fixture
fixtures/test-data.ts      typed test user, unique email generator, dummy card, file paths
fixtures/support.txt       upload fixture for E2E-802
pages/BasePage.ts          gives every page object a `header`
pages/components/          Header and CartItem components
pages/*.ts                 one page object per screen: Login, Signup, Contact, Products, Cart, Checkout, Payment
tests/setup/               auth setup and teardown
tests/*.spec.ts            one spec per ticket, plus mocking and cart
.github/workflows/ci.yml   CI
```

## Design decisions

**Page objects come from fixtures.** Tests ask for `loginPage` or `cartPage` instead of calling `new LoginPage(page)`. The fixtures are test scoped: Playwright creates one only when a test asks for it, and disposes of it when that test ends. Every test gets its own instance built on its own `page`, so the same instance is never shared between two tests or two workers.

**Cart checks are scoped to one row.** `cartPage.item(name)` returns a `CartItem` for the row whose product link has exactly that name. Price, quantity, total and the delete button are looked up inside that row only. With two products in the cart, each row is checked on its own and row order does not matter. Nothing uses `.first()`.

**One header component.** Login state, logout, delete account and the cart link live in `Header`. Every page object exposes it as `header`, so a header change is fixed in one file.

**One locator style.** Every locator is a `readonly` field set in the constructor. Assertions stay in the tests; page objects hold locators and actions only.

**Same action, different layer.** E2E-801 signs up through the UI because signup is the feature under test. E2E-803 creates its user through the API because signup is not what that ticket tests. The invoice is.

**Setup as fixtures.** `tempUser` gives a test a fresh fictional user and deletes it through the API afterwards, whether the test passed, failed, or already deleted it in the UI.

**Only tests that need a login depend on setup.** A login failure in setup cannot skip unrelated tickets.

**Test data comes from the catalog.** Cart and invoice tests read product names and prices from `/api/productsList` instead of hand typing them.

**Check the body, not only the status.** This API always returns HTTP 200, even for errors. The real result is `responseCode` inside the JSON.

**URLs are asserted.** After login, logout, signup, checkout and payment the test checks the URL, so a failure says where the user actually is.

**Gentle on a public site.** `workers: 1` and a single retry, so the suite never floods the demo service.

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

Windows 11, Chromium. Full run: **12 passed, 0 flaky.**

| Test                      | Result | Notes                                                                                   |
| ------------------------- | ------ | --------------------------------------------------------------------------------------- |
| setup                     | Pass   |                                                                                         |
| E2E-801                   | Pass   | Account created, relogin works, deleted in UI, backend returns 404 for the deleted user |
| E2E-802                   | Pass   | Attachment uploaded, dialog accepted, success notice shown                              |
| E2E-803                   | Pass   | Invoice downloaded, names the test user and the product price                           |
| E2E-804 (3 tests)         | Pass   | Schema, 405 inside HTTP 200, API matches UI for product 1                               |
| Network mocking (2 tests) | Pass   | Real add to cart vs mocked 500                                                          |
| Cart (2 tests)            | Pass   | Two products checked row by row; removing one leaves the other intact                   |
| teardown                  | Pass   | `200 Account deleted!`                                                                  |

**Blockers:** none for the tested flows. **Known environment issue:** the public site sometimes serves a "heavy load" page instead of the real one. This caused failures in earlier full runs, see Failure investigation.

**Evidence:** the HTML report and the downloaded invoice are attached to the pull request, and every CI run uploads its report as an artifact.

## Failure investigation

**Symptom.** Three tests failed only in full runs: the setup login timed out waiting for the email field, E2E-801 stayed on `/logout` instead of reaching `/login`, and the mocking test could not find the empty cart element. Each one passed when run alone.

**Root cause.** The site returned its own "heavy load" page instead of the real page. The public demo server was overloaded, so the expected elements were never rendered. This is an environment issue, not a defect in the tests or the app.

**Changes made.**

- Only E2E-803 depends on setup, so a setup failure cannot skip unrelated tickets.
- Tests wait for what the user sees (the login form, the "Cart is empty!" text) before checking URLs.
- `retries: 1` absorbs a single overloaded response. A retried pass is reported as flaky, not hidden.
- `workers: 1` stays, so the suite never adds load of its own.

## Known limitations and follow ups

- The site is a shared public demo. Its data and markup can change without notice, and ads can still slip through new hosts.
- CI runs against the same public site, so a "heavy load" response can fail a CI run. Rerun the job before treating it as a regression.
- The payment page accepts any card values. This suite does not test card validation because the site does not implement it.
- Only Chromium is configured. Firefox, WebKit and a mobile viewport are possible follow ups.
- Not yet covered: opening checkout or payment without logging in, pressing Back after logout, sorting and searching products.
- Multi tab and popup handling is not covered. The syllabus allows downloads or tabs, and E2E-803 covers downloads.
