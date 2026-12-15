import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartItem } from './components/CartItem';

export class CartPage extends BasePage {
  readonly rows: Locator;
  readonly emptyCart: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutLoginPrompt: Locator;
  readonly checkoutLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('#cart_info_table tbody tr');
    // Check the text the user sees, not an internal element id.
    this.emptyCart = page.getByText('Cart is empty!');
    this.proceedToCheckoutButton = page.locator('a.check_out', { hasText: 'Proceed To Checkout' });
    // Shown instead of checkout when a logged out user clicks Proceed To Checkout.
    const checkoutModal = page.locator('#checkoutModal');
    this.checkoutLoginPrompt = checkoutModal.getByText(/Register \/ Login account to proceed/i);
    this.checkoutLoginLink = checkoutModal.getByRole('link', { name: 'Register / Login' });
  }

  async goto() {
    await this.page.goto('/view_cart');
  }

  // Removes every product so a test starts from a known empty cart. Needed when
  // a logged in user's cart is saved on the server: a failed earlier attempt
  // could have left products behind.
  async empty() {
    await this.goto();
    for (let left = await this.rows.count(); left > 0; left--) {
      // Any row will do here, we are deleting all of them. Wait for the table
      // to shrink before the next click, because each delete is an AJAX call.
      await new CartItem(this.rows.first()).deleteButton.click();
      await this.rows.nth(left - 1).waitFor({ state: 'detached' });
    }
  }

  // The row for one product, found by its exact name. Never .first().
  item(productName: string): CartItem {
    return new CartItem(
      this.rows.filter({ has: this.page.getByRole('link', { name: productName, exact: true }) }),
    );
  }
}
