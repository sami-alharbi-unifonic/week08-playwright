# Week 08: Advanced Playwright

Regression coverage for the Automation Exercise training app (https://automationexercise.com).
All data is fictional. Emails use the reserved `example.test` domain and the card is a dummy test number.

## What is covered

| Ticket | Spec | Skills |
|---|---|---|
| E2E-801 Registration and cleanup | `tests/e2e-801-registration.spec.ts` | Full UI signup, log out and back in, UI delete, API cleanup in `afterEach` |
| E2E-802 Support attachment | `tests/e2e-802-contact-attachment.spec.ts` | File upload with `setInputFiles`, browser `confirm()` dialog |
| E2E-803 Invoice download | `tests/e2e-803-invoice-download.spec.ts` | Saved login (`storageState`), checkout, download event, file checks |
| E2E-804 API catalog check | `tests/e2e-804-catalog-api.spec.ts` | `APIRequestContext`, response schema, API vs UI comparison |
| Network mocking (Task 3) | `tests/network-mocking.spec.ts` | `page.route` to simulate a 500 error, compared with the real backend |
| Auth setup (Task 1, 2) | `tests/setup/auth.setup.ts`, `auth.teardown.ts` | User created and deleted through the API, session saved once |

Ad blocking in `fixtures/base.ts` runs for every test. It is also network interception.

## How to run

```bash
npm install
npx playwright install chromium
npx playwright test
npx playwright show-report
```

Run one ticket: `npx playwright test e2e-803`

Order of execution: `setup` creates a user and saves `.auth/user.json`, then all specs run, then `teardown` deletes that user. `.auth/` is gitignored.

## Project structure

```
api/client.ts          API helpers (createAccount, deleteAccount, verifyLogin, getProducts)
fixtures/base.ts       test with automatic ad blocking
fixtures/test-data.ts  unique user generator, dummy card, file paths
fixtures/support.txt   upload fixture for E2E-802
pages/                 page objects (LoginPage, SignupPage, ContactPage, ShopPage)
tests/setup/           auth setup and teardown
tests/*.spec.ts        one spec per ticket plus the mocking spec
```

## Design decisions

**Same action, different layer.** E2E-801 signs up through the UI because signup is the feature under test. E2E-803 creates its user through the API because signup is not what that ticket tests. The invoice is. API setup takes about a second and does not break when the signup form changes.

**Log in once, reuse the session.** The setup project logs in a single time and saves cookies with `storageState`. E2E-803 starts already logged in. E2E-801 does not use the saved session because it needs to start logged out.

**Cleanup that survives failures.** E2E-801 deletes its account in the UI as part of the test, and again through the API in `afterEach`. If the test fails halfway, no account is left behind. The shared setup user is removed by the teardown project.

**Check the body, not only the status.** This API always returns HTTP 200, even for errors. The real result is `responseCode` inside the JSON. E2E-804 has a test that proves this with the documented POST case (API 2).

**Gentle on a public site.** `workers: 1` and no local retries, so the suite never floods the demo service.

## Real backend vs mocks

Use the **real backend** when the test is about real behavior: does checkout work, does the invoice download, does the API return the catalog. E2E-801 to 804 all use the real backend because that is the point of a regression suite.

Use a **mock** when you need a state you cannot (or should not) create for real: server errors, timeouts, empty lists, rare edge cases. You cannot ask a public site to fail on purpose. `network-mocking.spec.ts` fakes a 500 on `/add_to_cart` and checks that the UI shows no confirmation and the cart stays empty. The same file has the real backend version next to it for comparison.

Use **blocking** for things that are not part of the test at all, like ads and trackers. They only add noise and flakiness.

Limit of mocking here: most pages on this site are rendered on the server. The browser never calls `/api/productsList`, so mocking that endpoint changes nothing in the UI. Only a few actions (add to cart, delete from cart, subscribe) make their own browser requests, so those are the only useful mocking targets.

## Results

Fill in after running `npx playwright test`.

| Test | Result | Notes |
|---|---|---|
| setup | | |
| E2E-801 | | |
| E2E-802 | | |
| E2E-803 | | invoice attached in HTML report |
| E2E-804 (3 tests) | | |
| Network mocking (2 tests) | | |
| teardown | | |

## Known limitations and follow ups

* The site is a shared public demo. Its data and markup can change without notice, and ads can still slip through new hosts. Add them to `AD_HOSTS` in `fixtures/base.ts` if a click gets intercepted.
* The payment page accepts any card values. This suite does not test card validation because the site does not implement it.
* Only Chromium is configured. Firefox and WebKit are a possible follow up.
* Multi tab and popup handling is not covered. The syllabus allows downloads or tabs, and E2E-803 covers downloads.
