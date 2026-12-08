import fs from 'fs';
import { test, expect } from '../fixtures/base';
import { STATE_FILE, dummyCard } from '../fixtures/test-data';
import { getProduct } from '../api/client';

// Signup is NOT what this ticket tests, so the user comes from the API
// (auth.setup.ts) and we start already logged in from the saved session.
test.use({ storageState: STATE_FILE });

test.describe('E2E-803 Invoice download', () => {
  test(
    'logged in user checks out and downloads the invoice',
    { tag: '@smoke' },
    async (
      { page, request, loginPage, productsPage, cartPage, checkoutPage, paymentPage },
      testInfo,
    ) => {
      // Name and price come from the catalog API, not hand typed, so a price
      // change on the site cannot leave a stale number in the test.
      const product = await getProduct(request, 1);
      const amount = product.price.replace('Rs. ', '');

      await test.step('session is reused (no login form)', async () => {
        await page.goto('/');
        await expect(loginPage.header.loggedInAs).toBeVisible();
      });

      await test.step('build the cart', async () => {
        await productsPage.goto();
        await productsPage.addToCart(product.id);
        await cartPage.goto();
        const item = cartPage.item(product.name);
        await expect(item.price).toHaveText(product.price);
        await expect(item.quantity).toHaveText('1');
      });

      await test.step('check out with dummy card values', async () => {
        await cartPage.proceedToCheckoutButton.click();
        await expect(page).toHaveURL(/\/checkout$/);
        await checkoutPage.placeOrder('Training order. Fictional data only.');
        await expect(page).toHaveURL(/\/payment$/);
        await paymentPage.pay(dummyCard);
        await expect(page).toHaveURL(/\/payment_done\/\d+$/);
        await expect(paymentPage.orderPlaced).toBeVisible();
      });

      await test.step('download the invoice and check the file', async () => {
        const download = await paymentPage.downloadInvoice();
        const fileName = download.suggestedFilename();
        expect(fileName).toMatch(/invoice.*\.txt$/i);

        const savedPath = testInfo.outputPath(fileName);
        await download.saveAs(savedPath);
        expect(fs.statSync(savedPath).size).toBeGreaterThan(0);

        // Right invoice, not just any file: our test user and the product's price.
        const invoiceText = fs.readFileSync(savedPath, 'utf8');
        expect(invoiceText).toContain('Test Trainee');
        expect(invoiceText).toContain(amount);

        // Keep the invoice in the HTML report as evidence.
        await testInfo.attach('invoice', { path: savedPath, contentType: 'text/plain' });
      });
    },
  );
});
