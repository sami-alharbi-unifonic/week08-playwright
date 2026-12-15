import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

// /product_details/{id}. The price has no label or test id on this site, so its
// selector is structural. Keeping it here means one place to fix if it changes.
export class ProductDetailsPage extends BasePage {
  readonly information: Locator;
  readonly name: Locator;
  readonly price: Locator;

  constructor(page: Page) {
    super(page);
    this.information = page.locator('.product-information');
    this.name = this.information.locator('h2');
    this.price = this.information.locator(':scope > span > span');
  }

  async goto(productId: number) {
    await this.page.goto(`/product_details/${productId}`);
  }
}
