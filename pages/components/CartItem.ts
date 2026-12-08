import { Locator } from '@playwright/test';

// One row of the cart table. Every check is scoped to this row, so tests keep
// working when the cart holds several products and do not depend on row order.
export class CartItem {
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;
  readonly total: Locator;
  readonly deleteButton: Locator;

  constructor(readonly row: Locator) {
    this.name = row.locator('.cart_description h4');
    this.price = row.locator('.cart_price');
    this.quantity = row.locator('.cart_quantity');
    this.total = row.locator('.cart_total');
    this.deleteButton = row.locator('.cart_quantity_delete');
  }
}
