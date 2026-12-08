import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly comment: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.comment = page.locator('textarea[name="message"]');
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
  }

  async placeOrder(comment: string) {
    await this.comment.fill(comment);
    await this.placeOrderButton.click();
  }
}
