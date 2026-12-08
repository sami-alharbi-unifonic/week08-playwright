import { Locator, Page } from '@playwright/test';
import type { TestUser } from '../fixtures/test-data';

export class SignupPage {
  readonly accountCreated: Locator;
  readonly accountDeleted: Locator;
  readonly continueButton: Locator;

  constructor(private page: Page) {
    this.accountCreated = page.locator('[data-qa="account-created"]');
    this.accountDeleted = page.locator('[data-qa="account-deleted"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async fillAccountInfo(user: TestUser) {
    const p = this.page;
    await p.locator(user.title === 'Mr' ? '#id_gender1' : '#id_gender2').check();
    await p.locator('[data-qa="password"]').fill(user.password);
    await p.locator('[data-qa="days"]').selectOption(user.birth_date);
    await p.locator('[data-qa="months"]').selectOption(user.birth_month);
    await p.locator('[data-qa="years"]').selectOption(user.birth_year);
    await p.locator('[data-qa="first_name"]').fill(user.firstname);
    await p.locator('[data-qa="last_name"]').fill(user.lastname);
    await p.locator('[data-qa="company"]').fill(user.company);
    await p.locator('[data-qa="address"]').fill(user.address1);
    await p.locator('[data-qa="address2"]').fill(user.address2);
    await p.locator('[data-qa="country"]').selectOption(user.country);
    await p.locator('[data-qa="state"]').fill(user.state);
    await p.locator('[data-qa="city"]').fill(user.city);
    await p.locator('[data-qa="zipcode"]').fill(user.zipcode);
    await p.locator('[data-qa="mobile_number"]').fill(user.mobile_number);
  }

  async createAccount() {
    await this.page.locator('[data-qa="create-account"]').click();
  }
}
