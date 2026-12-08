import { Download, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { dummyCard } from '../fixtures/test-data';

export class PaymentPage extends BasePage {
  readonly nameOnCard: Locator;
  readonly cardNumber: Locator;
  readonly cvc: Locator;
  readonly expiryMonth: Locator;
  readonly expiryYear: Locator;
  readonly payButton: Locator;
  readonly orderPlaced: Locator;
  readonly downloadInvoiceButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameOnCard = page.locator('[data-qa="name-on-card"]');
    this.cardNumber = page.locator('[data-qa="card-number"]');
    this.cvc = page.locator('[data-qa="cvc"]');
    this.expiryMonth = page.locator('[data-qa="expiry-month"]');
    this.expiryYear = page.locator('[data-qa="expiry-year"]');
    this.payButton = page.locator('[data-qa="pay-button"]');
    this.orderPlaced = page.locator('[data-qa="order-placed"]');
    this.downloadInvoiceButton = page.getByRole('link', { name: 'Download Invoice' });
  }

  async pay(card: typeof dummyCard) {
    await this.nameOnCard.fill(card.nameOnCard);
    await this.cardNumber.fill(card.number);
    await this.cvc.fill(card.cvc);
    await this.expiryMonth.fill(card.month);
    await this.expiryYear.fill(card.year);
    await this.payButton.click();
  }

  async downloadInvoice(): Promise<Download> {
    // Start waiting for the download before clicking, so we cannot miss it.
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.downloadInvoiceButton.click(),
    ]);
    return download;
  }
}
