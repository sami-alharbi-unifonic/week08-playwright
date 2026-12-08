import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { TestUser } from '../fixtures/test-data';

export class SignupPage extends BasePage {
  readonly titleMr: Locator;
  readonly titleMrs: Locator;
  readonly password: Locator;
  readonly birthDay: Locator;
  readonly birthMonth: Locator;
  readonly birthYear: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly company: Locator;
  readonly address1: Locator;
  readonly address2: Locator;
  readonly country: Locator;
  readonly state: Locator;
  readonly city: Locator;
  readonly zipcode: Locator;
  readonly mobileNumber: Locator;
  readonly createAccountButton: Locator;
  readonly accountCreated: Locator;
  readonly accountDeleted: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    const qa = (id: string) => page.locator(`[data-qa="${id}"]`);
    this.titleMr = page.locator('#id_gender1');
    this.titleMrs = page.locator('#id_gender2');
    this.password = qa('password');
    this.birthDay = qa('days');
    this.birthMonth = qa('months');
    this.birthYear = qa('years');
    this.firstName = qa('first_name');
    this.lastName = qa('last_name');
    this.company = qa('company');
    this.address1 = qa('address');
    this.address2 = qa('address2');
    this.country = qa('country');
    this.state = qa('state');
    this.city = qa('city');
    this.zipcode = qa('zipcode');
    this.mobileNumber = qa('mobile_number');
    this.createAccountButton = qa('create-account');
    this.accountCreated = qa('account-created');
    this.accountDeleted = qa('account-deleted');
    this.continueButton = qa('continue-button');
  }

  async fillAccountInfo(user: TestUser) {
    await (user.title === 'Mr' ? this.titleMr : this.titleMrs).check();
    await this.password.fill(user.password);
    await this.birthDay.selectOption(user.birth_date);
    await this.birthMonth.selectOption(user.birth_month);
    await this.birthYear.selectOption(user.birth_year);
    await this.firstName.fill(user.firstname);
    await this.lastName.fill(user.lastname);
    await this.company.fill(user.company);
    await this.address1.fill(user.address1);
    await this.address2.fill(user.address2);
    await this.country.selectOption(user.country);
    await this.state.fill(user.state);
    await this.city.fill(user.city);
    await this.zipcode.fill(user.zipcode);
    await this.mobileNumber.fill(user.mobile_number);
  }
}
