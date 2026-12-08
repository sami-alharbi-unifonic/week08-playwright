import { Locator, Page } from '@playwright/test';

// The top navigation bar. It is the same on every page, so every page object
// exposes it as `header` and a header change is fixed in this one file.
export class Header {
  readonly loggedInAs: Locator;
  readonly loginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly cartLink: Locator;
  readonly productsLink: Locator;

  constructor(page: Page) {
    const nav = page.locator('.shop-menu');
    this.loggedInAs = nav.locator('a', { hasText: 'Logged in as' });
    this.loginLink = nav.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = nav.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = nav.getByRole('link', { name: 'Delete Account' });
    this.cartLink = nav.getByRole('link', { name: 'Cart' });
    this.productsLink = nav.getByRole('link', { name: 'Products' });
  }
}
