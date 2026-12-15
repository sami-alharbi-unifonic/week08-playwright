import { test as base, expect } from '@playwright/test';
import { Header } from '../pages/components/Header';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { ContactPage } from '../pages/ContactPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { PaymentPage } from '../pages/PaymentPage';
import { deleteAccount } from '../api/client';
import { homeUrl, newUser, TestUser } from './test-data';

// Ad and tracking hosts. The site is full of Google ads, including a full screen
// vignette that covers buttons and makes clicks flaky. Blocking them is our first
// use of network interception.
const AD_HOSTS =
  /googlesyndication|doubleclick|googleadservices|adservice\.google|google-analytics|googletagmanager|fundingchoicesmessages|adtrafficquality/;

type Fixtures = {
  blockAds: void;
  home: RegExp;
  header: Header;
  loginPage: LoginPage;
  signupPage: SignupPage;
  contactPage: ContactPage;
  productsPage: ProductsPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  tempUser: TestUser;
};

// All fixtures here are test scoped: created only when a test asks for them,
// torn down when that test ends. Every test gets its own instances, so nothing
// is shared between two tests or two workers.
export const test = base.extend<Fixtures>({
  blockAds: [
    async ({ context }, use) => {
      await context.route(AD_HOSTS, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],

  // Home page URL, built from baseURL in the config.
  home: async ({ baseURL }, use) => use(homeUrl(baseURL)),

  // The top navigation bar, the same on every page.
  header: async ({ page }, use) => use(new Header(page)),

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),

  // A fresh fictional user for one test. After the test, it is deleted through
  // the API whether the test passed, failed, or already deleted it in the UI.
  // 200 = deleted now, 404 = already gone (for example deleted in the UI).
  // Anything else means an account may be left on the public site, so it is
  // shown as a warning in the report instead of failing silently.
  tempUser: async ({ request }, use, testInfo) => {
    const user = newUser(testInfo.workerIndex);
    await use(user);
    const body = await deleteAccount(request, user.email, user.password);
    if (body.responseCode !== 200 && body.responseCode !== 404) {
      testInfo.annotations.push({
        type: 'warning',
        description: `Cleanup did not delete ${user.email}: ${body.responseCode} ${body.message}`,
      });
    }
  },
});

export { expect };
