import { test, expect } from '../fixtures/base';
import { SUPPORT_FILE, contactMessage } from '../fixtures/test-data';
import { ContactPage } from '../pages/ContactPage';

test.describe('E2E-802 Support attachment workflow', () => {
  test('customer submits the support form with an attachment', async ({ page }) => {
    const contact = new ContactPage(page);

    await contact.goto();
    await contact.fill(contactMessage);
    await contact.attach(SUPPORT_FILE);
    await contact.submitAndAcceptDialog();

    await expect(contact.successNotice).toContainText(
      'Success! Your details have been submitted successfully.',
    );
  });
});
