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

      // Prove the confirm dialog really appeared and was handled. Without this
      // the test would also pass if the site stopped asking for confirmation.
      await expect
        .poll(() => contactPage.lastDialog, { message: 'a confirm dialog was shown' })
        .toEqual({ type: 'confirm', message: expect.stringMatching(/proceed/i) });

      await expect(page).toHaveURL(/\/contact_us$/);
      await expect(contactPage.successNotice).toContainText(
        'Success! Your details have been submitted successfully.',
      );
    },
  );
});
