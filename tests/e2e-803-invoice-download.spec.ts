import fs from 'fs';
import { test, expect } from '../fixtures/base';
import { STATE_FILE, dummyCard } from '../fixtures/test-data';
import { LoginPage } from '../pages/LoginPage';
import { ShopPage } from '../pages/ShopPage';

// Signup is NOT what this ticket tests, so the user comes from the API
// (auth.setup.ts) and we start already logged in from the saved session.
test.use({ storageState: STATE_FILE });

test.describe('E2E-803 Invoice download', () => {
  test('logged in user checks out and downloads the invoice', async ({ page }, testInfo) => {
    const login = new LoginPage(page);
    const shop = new ShopPage(page);
    const productId = 1;

    await test.step('session is reused (no login form)', async () => {
      await page.goto('/');
      await expect(login.loggedInAs).toBeVisible();
    });

    await test.step('build the cart', async () => {
      await shop.gotoProducts();
      await shop.addToCartButton(productId).click();
      await expect(shop.cartModal).toHaveClass(/show/);
      await shop.gotoCart();
      await expect(shop.cartRow(productId)).toBeVisible();
    });

    await test.step('check out with dummy card values', async () => {
      await shop.proceedToCheckout();
      await expect(page).toHaveURL(/\/checkout/);
      await shop.placeOrder('Training order. Fictional data only.');
      await expect(page).toHaveURL(/\/payment/);
      await shop.pay(dummyCard);
      await expect(shop.orderPlaced).toBeVisible();
    });

    await test.step('download the invoice and check the file', async () => {
      const download = await shop.downloadInvoice();
      const fileName = download.suggestedFilename();
      expect(fileName).toMatch(/invoice.*\.txt$/i);

      const savedPath = testInfo.outputPath(fileName);
      await download.saveAs(savedPath);
      expect(fs.statSync(savedPath).size).toBeGreaterThan(0);

      // Right invoice, not just any file: our test user and product 1's price (Rs. 500).
      const invoiceText = fs.readFileSync(savedPath, 'utf8');
      expect(invoiceText).toContain('Test Trainee');
      expect(invoiceText).toContain('500');

      // Keep the invoice in the HTML report as evidence.
      await testInfo.attach('invoice', { path: savedPath, contentType: 'text/plain' });
    });
  });
});
