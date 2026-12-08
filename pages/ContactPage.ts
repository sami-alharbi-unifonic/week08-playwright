import { Locator, Page } from '@playwright/test';

export class ContactPage {
  readonly successNotice: Locator;

  constructor(private page: Page) {
    this.successNotice = page.locator('.status.alert-success');
  }

  async goto() {
    await this.page.goto('/contact_us');
  }

  async fill(data: { name: string; email: string; subject: string; message: string }) {
    await this.page.locator('[data-qa="name"]').fill(data.name);
    await this.page.locator('[data-qa="email"]').fill(data.email);
    await this.page.locator('[data-qa="subject"]').fill(data.subject);
    await this.page.locator('[data-qa="message"]').fill(data.message);
  }

  async attach(filePath: string) {
    await this.page.locator('input[name="upload_file"]').setInputFiles(filePath);
  }

  async submitAndAcceptDialog() {
    // The site opens a browser confirm() on submit. The handler must be
    // registered BEFORE the click, or the test hangs waiting for the dialog.
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.page.locator('[data-qa="submit-button"]').click();
  }
}
