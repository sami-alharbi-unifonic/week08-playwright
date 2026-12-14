import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import type { TestUser } from '../fixtures/test-data';

export type Product = {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: { usertype: { usertype: string }; category: string };
};

// Automation Exercise always answers HTTP 200, even for errors.
// The real result is in body.responseCode, so we always read both.
// This is the one place an expect lives outside a test: a non 200 transport
// status means the API layer itself broke, and every caller wants that to fail
// loudly with the same message. See README, "Design decisions".
async function readBody(res: APIResponse) {
  expect(res.status(), 'transport status').toBe(200);
  return res.json();
}

export async function createAccount(request: APIRequestContext, user: TestUser) {
  // Docs: form parameters, not JSON.
  const body = await readBody(await request.post('/api/createAccount', { form: { ...user } }));
  expect(body.responseCode, body.message).toBe(201);
}

// Used for cleanup, so it never fails a test. Returns the body for logging.
export async function deleteAccount(request: APIRequestContext, email: string, password: string) {
  const res = await request.delete('/api/deleteAccount', { form: { email, password } });
  return res.json().catch(() => ({ responseCode: res.status(), message: 'non JSON response' }));
}

export async function verifyLogin(request: APIRequestContext, email: string, password: string) {
  const body = await readBody(
    await request.post('/api/verifyLogin', { form: { email, password } }),
  );
  return body as { responseCode: number; message: string };
}

export async function getProducts(request: APIRequestContext) {
  const body = await readBody(await request.get('/api/productsList'));
  return body as { responseCode: number; products: Product[] };
}

// One lookup, one clear error. Tests get a Product, never undefined.
export async function getProduct(request: APIRequestContext, id: number): Promise<Product> {
  const { products } = await getProducts(request);
  const product = products.find((p) => p.id === id);
  if (!product) throw new Error(`Product ${id} is not in /api/productsList`);
  return product;
}
