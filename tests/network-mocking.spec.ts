import { test, expect } from '../fixtures/base';

// Most pages on this site are rendered on the server, so mocking
// /api/productsList changes nothing in the UI. The add to cart button is one
// of the few places the browser makes its own AJAX call (GET /add_to_cart/{id}),
// so that is what we intercept.
test.describe('Network mocking', { tag: '@mock' }, () => {
  const productId = 1;

  test('real backend: add to cart confirms and fills the cart', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.goto();
    await productsPage.addToCartButton(productId).click();
    await expect(productsPage.cartModal).toHaveClass(/show/);

    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(1);
  });

  test('mocked 500: add to cart shows no confirmation and the cart stays empty', async ({
    page,
    productsPage,
    cartPage,
  }) => {
    await page.route('**/add_to_cart/**', (route) =>
      route.fulfill({ status: 500, contentType: 'text/plain', body: 'Simulated server error' }),
    );

    await productsPage.goto();
    const mockedCall = page.waitForResponse(/\/add_to_cart\/\d+/);
    await productsPage.addToCartButton(productId).click();
    expect((await mockedCall).status()).toBe(500);

    await expect(productsPage.cartModal).not.toHaveClass(/show/);

    await cartPage.goto();
    await expect(cartPage.emptyCart).toBeVisible();
    await expect(cartPage.rows).toHaveCount(0);
  });
});
