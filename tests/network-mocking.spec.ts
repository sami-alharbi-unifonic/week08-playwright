import { test, expect } from '../fixtures/base';
import { ShopPage } from '../pages/ShopPage';

// Most pages on this site are rendered on the server, so mocking
// /api/productsList changes nothing in the UI. The add to cart button is one
// of the few places the browser makes its own AJAX call (GET /add_to_cart/{id}),
// so that is what we intercept.
test.describe('Network mocking', () => {
  const productId = 1;

  test('real backend: add to cart confirms and fills the cart', async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.gotoProducts();
    await shop.addToCartButton(productId).click();
    await expect(shop.cartModal).toHaveClass(/show/);

    await shop.gotoCart();
    await expect(shop.cartRow(productId)).toBeVisible();
  });

  test('mocked 500: add to cart shows no confirmation and the cart stays empty', async ({
    page,
  }) => {
    const shop = new ShopPage(page);
    await page.route('**/add_to_cart/**', (route) =>
      route.fulfill({ status: 500, contentType: 'text/plain', body: 'Simulated server error' }),
    );

    await shop.gotoProducts();
    const mockedCall = page.waitForResponse(/\/add_to_cart\/\d+/);
    await shop.addToCartButton(productId).click();
    expect((await mockedCall).status()).toBe(500);

    await expect(shop.cartModal).not.toHaveClass(/show/);

    await shop.gotoCart();
    await expect(shop.emptyCart).toBeVisible();
    await expect(shop.cartRow(productId)).toHaveCount(0);
  });
});
