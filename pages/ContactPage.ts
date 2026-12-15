import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactPage extends BasePage {
  readonly name: Locator;
  readonly email: Locator;
  readonly subject: Locator;
  readonly message: Locator;
  readonly attachment: Locator;
  readonly submitButton: Locator;
  readonly successNotice: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.locator('[data-qa="name"]');
    this.email = page.locator('[data-qa="email"]');
    this.subject = page.locator('[data-qa="subject"]');
    this.message = page.locator('[data-qa="message"]');
    this.attachment = page.locator('input[name="upload_file"]');
    this.submitButton = page.locator('[data-qa="submit-button"]');
    this.successNotice = page.locator('.status.alert-success');
  }

  async goto() {
    await this.page.goto('/contact_us');
  }

  async fillForm(data: { name: string; email: string; subject: string; message: string }) {
    await this.name.fill(data.name);
    await this.email.fill(data.email);
    await this.subject.fill(data.subject);
    await this.message.fill(data.message);
  }

  async attach(filePath: string) {
    await this.attachment.setInputFiles(filePath);
  }

  // Filled in when the browser dialog appears, so the test can prove that a
  // dialog was really shown and check what it said. Stays undefined if none.
  lastDialog: { type: string; message: string } | undefined;

  async submitAndAcceptDialog() {
    // The site opens a browser confirm() on submit. The handler must be
    // registered BEFORE the click, or the test hangs waiting for the dialog.
    this.lastDialog = undefined;
    this.page.once('dialog', async (dialog) => {
      this.lastDialog = { type: dialog.type(), message: dialog.message() };
      await dialog.accept();
    });
    await this.submitButton.click();
  }
}
