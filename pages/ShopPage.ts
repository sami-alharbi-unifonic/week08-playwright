import { Download, Locator, Page } from '@playwright/test';
import type { dummyCard } from '../fixtures/test-data';

export class ShopPage {
  readonly cartModal: Locator;
  readonly emptyCart: Locator;
  readonly orderPlaced: Locator;

  constructor(private page: Page) {
    this.cartModal = page.locator('#cartModal');
    // Check the text the user sees, not an internal element id.
    this.emptyCart = page.getByText('Cart is empty!');
    this.orderPlaced = page.locator('[data-qa="order-placed"]');
  }

  // Each product card has two add buttons (normal and hover overlay).
  // We use the visible one inside .productinfo.
  addToCartButton(productId: number): Locator {
    return this.page.locator(`.productinfo .add-to-cart[data-product-id="${productId}"]`);
  }

  cartRow(productId: number): Locator {
    return this.page.locator(`#product-${productId}`);
  }

  async gotoProducts() {
    await this.page.goto('/products');
  }

  async gotoCart() {
    await this.page.goto('/view_cart');
  }

  async proceedToCheckout() {
    await this.page.locator('a.check_out', { hasText: 'Proceed To Checkout' }).click();
  }

  async placeOrder(comment: string) {
    await this.page.locator('textarea[name="message"]').fill(comment);
    await this.page.getByRole('link', { name: 'Place Order' }).click();
  }

  async pay(card: typeof dummyCard) {
    const p = this.page;
    await p.locator('[data-qa="name-on-card"]').fill(card.nameOnCard);
    await p.locator('[data-qa="card-number"]').fill(card.number);
    await p.locator('[data-qa="cvc"]').fill(card.cvc);
    await p.locator('[data-qa="expiry-month"]').fill(card.month);
    await p.locator('[data-qa="expiry-year"]').fill(card.year);
    await p.locator('[data-qa="pay-button"]').click();
  }

  async downloadInvoice(): Promise<Download> {
    // Start waiting for the download before clicking, so we cannot miss it.
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.page.getByRole('link', { name: 'Download Invoice' }).click(),
    ]);
    return download;
  }
}
