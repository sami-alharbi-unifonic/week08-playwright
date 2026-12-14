import { test, expect } from '../fixtures/base';
import { getProduct } from '../api/client';

// Checkout must not open for a logged out user. This file runs in the
// chromium project, which starts without a saved session.
test.describe('Checkout while logged out', { tag: '@cart' }, () => {
  test('proceed to checkout asks the user to log in', async ({
    page,
    request,
    productsPage,
    cartPage,
  }) => {
    const product = await getProduct(request, 1);

    await productsPage.goto();
    await productsPage.addToCart(product.id);
    await cartPage.goto();
    await expect(cartPage.item(product.name).price).toHaveText(product.price);

    await cartPage.proceedToCheckoutButton.click();

    await expect(cartPage.checkoutLoginPrompt).toBeVisible();
    await expect(page).toHaveURL(/\/view_cart$/);

    await cartPage.checkoutLoginLink.click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
