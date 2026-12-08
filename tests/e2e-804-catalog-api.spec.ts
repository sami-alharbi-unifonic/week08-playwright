import { test, expect } from '../fixtures/base';
import { getProduct, getProducts } from '../api/client';

test.describe('E2E-804 API backed catalog validation', () => {
  test(
    'GET /api/productsList returns a usable catalog',
    { tag: ['@api', '@smoke'] },
    async ({ request }) => {
      const body = await getProducts(request);

      expect(body.responseCode).toBe(200);
      expect(body.products.length).toBeGreaterThan(0);

      for (const product of body.products) {
        expect(product).toMatchObject({
          id: expect.any(Number),
          name: expect.any(String),
          price: expect.stringMatching(/^Rs\. \d+$/),
          brand: expect.any(String),
          category: { usertype: { usertype: expect.any(String) }, category: expect.any(String) },
        });
      }

      const ids = body.products.map((p) => p.id);
      expect(new Set(ids).size, 'product ids are unique').toBe(ids.length);
    },
  );

  test(
    'POST /api/productsList is rejected, but still with HTTP 200',
    { tag: '@api' },
    async ({ request }) => {
      // Documented as API 2. Shows why checking res.status() alone is not enough.
      const res = await request.post('/api/productsList');
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.responseCode).toBe(405);
      expect(body.message).toBe('This request method is not supported.');
    },
  );

  test(
    'API product matches the UI product page for the same id',
    { tag: '@api' },
    async ({ request, page }) => {
      const product = await getProduct(request, 1);

      // Same id on both sides: /api/productsList id == /product_details/{id}
      await page.goto(`/product_details/${product.id}`);
      const info = page.locator('.product-information');
      await expect(info.locator('h2')).toHaveText(product.name);
      await expect(info.locator(':scope > span > span')).toHaveText(product.price);
      await expect(info).toContainText(`Brand: ${product.brand}`);
    },
  );
});
