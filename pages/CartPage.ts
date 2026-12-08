import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CartItem } from './components/CartItem';

export class CartPage extends BasePage {
  readonly rows: Locator;
  readonly emptyCart: Locator;
  readonly proceedToCheckoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('#cart_info_table tbody tr');
    // Check the text the user sees, not an internal element id.
    this.emptyCart = page.getByText('Cart is empty!');
    this.proceedToCheckoutButton = page.locator('a.check_out', { hasText: 'Proceed To Checkout' });
  }

  async goto() {
    await this.page.goto('/view_cart');
  }

  // The row for one product, found by its exact name. Never .first().
  item(productName: string): CartItem {
    return new CartItem(
      this.rows.filter({ has: this.page.getByRole('link', { name: productName, exact: true }) }),
    );
  }
}
