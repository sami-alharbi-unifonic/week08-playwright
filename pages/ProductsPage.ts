import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly cartModal: Locator;
  readonly cartModalOpen: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartModal = page.locator('#cartModal');
    this.cartModalOpen = page.locator('#cartModal.show');
    this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
  }

  async goto() {
    await this.page.goto('/products');
  }

  // Each product card has two add buttons (normal and hover overlay).
  // We use the visible one inside .productinfo.
  addToCartButton(productId: number): Locator {
    return this.page.locator(`.productinfo .add-to-cart[data-product-id="${productId}"]`);
  }

  // Adds a product and closes the "Added!" modal so the next click is not blocked.
  async addToCart(productId: number) {
    await this.addToCartButton(productId).click();
    await this.cartModalOpen.waitFor();
    await this.continueShoppingButton.click();
  }
}
