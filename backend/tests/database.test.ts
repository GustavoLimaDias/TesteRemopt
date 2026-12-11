import { describe, expect, it } from 'vitest';
import { Product } from '../src/models';

describe('restrições do banco', () => {
  it('recusa estoque negativo mesmo sem passar pela API', async () => {
    const product = await Product.create({ name: 'Arroz 5kg', priceCents: 2890, stock: 1 });

    await expect(product.decrement('stock', { by: 2 })).rejects.toThrow(
      'products_stock_not_negative',
    );
  });

  it('recusa preço zerado', async () => {
    await expect(Product.create({ name: 'Arroz 5kg', priceCents: 0, stock: 1 })).rejects.toThrow(
      'products_price_cents_positive',
    );
  });
});
