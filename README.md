# Week 08: Advanced Playwright

Regression coverage for the Automation Exercise training app (https://automationexercise.com).
All data is fictional. Emails use the reserved `example.test` domain and the card is a dummy test number.

## What is covered

| Ticket                           | Spec                                            | Skills                                                                      |
| -------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------- |
| E2E-801 Registration and cleanup | `tests/e2e-801-registration.spec.ts`            | Full UI signup, log out and back in, UI delete, API cleanup in `afterEach`  |
| E2E-802 Support attachment       | `tests/e2e-802-contact-attachment.spec.ts`      | File upload with `setInputFiles`, browser `confirm()` dialog                |
| E2E-803 Invoice download         | `tests/e2e-803-invoice-download.spec.ts`        | Saved login (`storageState`), checkout, download event, file content checks |
| E2E-804 API catalog check        | `tests/e2e-804-catalog-api.spec.ts`             | `APIRequestContext`, response schema, API vs UI comparison                  |
| Network mocking (Task 3)         | `tests/network-mocking.spec.ts`                 | `page.route` to simulate a 500 error, compared with the real backend        |
| Auth setup (Task 1, 2)           | `tests/setup/auth.setup.ts`, `auth.teardown.ts` | User created and deleted through the API, session saved once                |

Ad blocking in `fixtures/base.ts` runs for every test. It is also network interception.

## How to run

```bash
npm install
npx playwright install chromium
npx playwright test
npx playwright show-report
```

Run one ticket: `npx playwright test e2e-803`
Watch it in a browser: `npx playwright test e2e-803 --headed`

## Projects

| Project     | Runs                                                             | Depends on setup            |
| ----------- | ---------------------------------------------------------------- | --------------------------- |
| `chromium`  | 801, 802, 804, network mocking                                   | No. These start logged out. |
| `logged-in` | 803                                                              | Yes                         |
| `setup`     | Creates a user through the API, logs in, saves `.auth/user.json` |                             |
| `teardown`  | Deletes that user through the API                                |                             |

`.auth/` is gitignored, so the saved session and test credentials are never committed.

## Project structure

```
api/client.ts          API helpers (createAccount, deleteAccount, verifyLogin, getProducts)
fixtures/base.ts       test with automatic ad blocking
fixtures/test-data.ts  unique user generator, dummy card, file paths
fixtures/support.txt   upload fixture for E2E-802
pages/                 page objects (LoginPage, SignupPage, ContactPage, ShopPage)
tests/setup/           auth setup and teardown
tests/*.spec.ts        one spec per ticket plus the mocking spec
evidence/              final run report and downloaded invoice
```

## Design decisions

**Same action, different layer.** E2E-801 signs up through the UI because signup is the feature under test. E2E-803 creates its user through the API because signup is not what that ticket tests. The invoice is. API setup takes about a second and does not break when the signup form changes.

**Log in once, reuse the session.** The setup project logs in a single time and saves cookies with `storageState`. E2E-803 starts already logged in.

**Only tests that need a login depend on setup.** See the failure investigation below for why.

**Cleanup that survives failures.** E2E-801 deletes its account in the UI as part of the test, and again through the API in `afterEach`. If the test fails halfway, no account is left behind. The shared setup user is removed by the teardown project.

**Check the body, not only the status.** This API always returns HTTP 200, even for errors. The real result is `responseCode` inside the JSON. E2E-804 has a test that proves this with the documented POST case (API 2).

**Check the right file, not just any file.** E2E-803 reads the downloaded invoice and checks it names the test user and the price of the product bought.

**Gentle on a public site.** `workers: 1` and a single retry, so the suite never floods the demo service.

## Real backend vs mocks

Use the **real backend** when the test is about real behavior: does checkout work, does the invoice download, does the API return the catalog. E2E-801 to 804 all use the real backend because that is the point of a regression suite.

Use a **mock** when you need a state you cannot (or should not) create for real: server errors, timeouts, empty lists, rare edge cases. You cannot ask a public site to fail on purpose. `network-mocking.spec.ts` fakes a 500 on `/add_to_cart` and checks that the UI shows no confirmation and the cart stays empty. The same file has the real backend version next to it for comparison.

Use **blocking** for things that are not part of the test at all, like ads and trackers. They only add noise and flakiness.

Limit of mocking here: most pages on this site are rendered on the server. The browser never calls `/api/productsList`, so mocking that endpoint changes nothing in the UI. Only a few actions (add to cart, delete from cart, subscribe) make their own browser requests, so those are the only useful mocking targets.

## Results

Windows 11, Chromium. Final full run: **10 passed, 0 flaky, 1.1 minutes.**

| Test                      | Result | Notes                                                               |
| ------------------------- | ------ | ------------------------------------------------------------------- |
| setup                     | Pass   | Earlier failures caused by site overload, see Failure investigation |
| E2E-801                   | Pass   | Account created, relogin works, deleted in UI                       |
| E2E-802                   | Pass   | Attachment uploaded, dialog accepted, success notice shown          |
| E2E-803                   | Pass   | Invoice downloaded, names the test user and amount 500              |
| E2E-804 (3 tests)         | Pass   | Schema, 405 inside HTTP 200, API matches UI for product 1           |
| Network mocking (2 tests) | Pass   | Real add to cart vs mocked 500                                      |
| teardown                  | Pass   | `200 Account deleted!`                                              |

**Blockers:** none. The checkout and invoice flow was available.

**Evidence:** [full run report](evidence/report-summary.pdf) · [E2E-803 downloaded invoice](evidence/803-invoice.txt)

## Failure investigation

**Symptom.** Three tests failed only in full runs: the setup login timed out waiting for the email field, E2E-801 stayed on `/logout` instead of reaching `/login`, and the mocking test could not find the empty cart element. Each one passed when run alone.

**Root cause.** The site returned its own "heavy load" page instead of the real page. The public demo server was overloaded, so the expected elements were never rendered. This is an environment issue, not a defect in the tests or the app.

**Changes made.**

- Only E2E-803 depends on setup, so a setup failure cannot skip unrelated tickets.
- Tests wait for what the user sees (the login form, the "Cart is empty!" text) instead of URLs or internal element ids.
- `retries: 1` absorbs a single overloaded response. A retried pass is reported as flaky, not hidden.
- `workers: 1` stays, so the suite never adds load of its own.

**Evidence.** The failing runs showed the site's "heavy load" page in their failure screenshots. Those runs were overwritten by later runs, so this is recorded from observation.

## Known limitations and follow ups

- The site is a shared public demo. Its data and markup can change without notice, and ads can still slip through new hosts.
- The payment page accepts any card values. This suite does not test card validation because the site does not implement it.
- Only Chromium is configured. Firefox and WebKit are a possible follow up.
- Multi tab and popup handling is not covered. The syllabus allows downloads or tabs, and E2E-803 covers downloads.
