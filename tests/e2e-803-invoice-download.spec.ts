import fs from 'fs';
import { test, expect } from '../fixtures/base';
import {
  STATE_FILE,
  dummyCard,
  priceValue,
  readSavedAccount,
  wholeNumber,
} from '../fixtures/test-data';
import { getProduct } from '../api/client';

// Signup is NOT what this ticket tests, so the user comes from the API
// (auth.setup.ts) and we start already logged in from the saved session.
test.use({ storageState: STATE_FILE });

// The setup user's cart is saved on the server. Every test empties it first,
// so a failed earlier attempt (or the other test in this file) cannot leave a
// product behind and make a retry fail with quantity 2.
test.describe('E2E-803 Invoice download', () => {
  test(
    'logged in user checks out and downloads the invoice',
    { tag: '@smoke' },
    async (
      { page, request, header, productsPage, cartPage, checkoutPage, paymentPage },
      testInfo,
    ) => {
      const account = readSavedAccount();
      // Name and price come from the catalog API, not hand typed, so a price
      // change on the site cannot leave a stale number in the test.
      const product = await getProduct(request, 1);
      const amount = priceValue(product.price);

      await test.step('session is reused (no login form)', async () => {
        await page.goto('/');
        await expect(header.loggedInAs).toContainText(account.name);
      });

      await test.step('start from an empty cart', async () => {
        await cartPage.empty();
        await expect(cartPage.rows).toHaveCount(0);
      });

      await test.step('build the cart', async () => {
        await productsPage.goto();
        await productsPage.addToCart(product.id);
        await cartPage.goto();
        await expect(cartPage.rows).toHaveCount(1);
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

        // Right invoice, not just any file: the logged in user's name and the
        // exact amount (500 must not also match 1500 or 5000).
        const invoiceText = fs.readFileSync(savedPath, 'utf8');
        expect(invoiceText).toContain(account.name);
        expect(invoiceText).toMatch(wholeNumber(amount));

        // Keep the invoice in the HTML report as evidence.
        await testInfo.attach('invoice', { path: savedPath, contentType: 'text/plain' });
      });
    },
  );

  test('invoice total covers two different products', async ({
    request,
    productsPage,
    cartPage,
    checkoutPage,
    paymentPage,
    page,
  }, testInfo) => {
    const account = readSavedAccount();
    const first = await getProduct(request, 1);
    const second = await getProduct(request, 2);
    const total = priceValue(first.price) + priceValue(second.price);

    await test.step('start from an empty cart', async () => {
      await cartPage.empty();
      await expect(cartPage.rows).toHaveCount(0);
    });

    await test.step('add two products', async () => {
      await productsPage.goto();
      await productsPage.addToCart(first.id);
      await productsPage.addToCart(second.id);
      await cartPage.goto();
      await expect(cartPage.rows).toHaveCount(2);
    });

    await test.step('check out', async () => {
      await cartPage.proceedToCheckoutButton.click();
      await expect(page).toHaveURL(/\/checkout$/);
      await checkoutPage.placeOrder('Training order with two products. Fictional data only.');
      await expect(page).toHaveURL(/\/payment$/);
      await paymentPage.pay(dummyCard);
      await expect(paymentPage.orderPlaced).toBeVisible();
    });

    await test.step('invoice shows the combined total', async () => {
      const download = await paymentPage.downloadInvoice();
      const savedPath = testInfo.outputPath(download.suggestedFilename());
      await download.saveAs(savedPath);

      const invoiceText = fs.readFileSync(savedPath, 'utf8');
      expect(invoiceText).toContain(account.name);
      expect(invoiceText).toMatch(wholeNumber(total));
      await testInfo.attach('invoice', { path: savedPath, contentType: 'text/plain' });
    });
  });
});
