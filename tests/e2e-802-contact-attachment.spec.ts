import { test, expect } from '../fixtures/base';
import { SUPPORT_FILE, contactMessage } from '../fixtures/test-data';

test.describe('E2E-802 Support attachment workflow', () => {
  test(
    'customer submits the support form with an attachment',
    { tag: '@smoke' },
    async ({ page, contactPage }) => {
      await contactPage.goto();
      await contactPage.fillForm(contactMessage);
      await contactPage.attach(SUPPORT_FILE);
      await contactPage.submitAndAcceptDialog();

      await expect(page).toHaveURL(/\/contact_us$/);
      await expect(contactPage.successNotice).toContainText(
        'Success! Your details have been submitted successfully.',
      );
    },
  );
});
