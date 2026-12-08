import { test, expect } from '../fixtures/base';
import { getProduct } from '../api/client';

// Proves the cart checks are scoped to one row: with two products in the cart,
// each row is checked on its own and row order does not matter.
test.describe('Cart with several products', { tag: '@cart' }, () => {
  test('each product shows its own name, price and quantity', async ({
    request,
    productsPage,
    cartPage,
  }) => {
    const blueTop = await getProduct(request, 1);
    const menTshirt = await getProduct(request, 2);

    await productsPage.goto();
    await productsPage.addToCart(blueTop.id);
    await productsPage.addToCart(menTshirt.id);

    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(2);

    for (const product of [blueTop, menTshirt]) {
      const item = cartPage.item(product.name);
      await expect(item.price).toHaveText(product.price);
      await expect(item.quantity).toHaveText('1');
      await expect(item.total).toHaveText(product.price);
    }
  });

  test('removing one product updates only that row', async ({
    request,
    productsPage,
    cartPage,
  }) => {
    const blueTop = await getProduct(request, 1);
    const menTshirt = await getProduct(request, 2);

    await productsPage.goto();
    await productsPage.addToCart(blueTop.id);
    await productsPage.addToCart(menTshirt.id);
    await cartPage.goto();

    await cartPage.item(blueTop.name).deleteButton.click();

    await expect(cartPage.item(blueTop.name).row).toHaveCount(0);
    await expect(cartPage.item(menTshirt.name).price).toHaveText(menTshirt.price);
    await expect(cartPage.rows).toHaveCount(1);
  });
});
