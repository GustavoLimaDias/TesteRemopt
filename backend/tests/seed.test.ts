import { describe, expect, it } from 'vitest';
import { seedProducts } from '../src/database/seeders/products.seeder';
import { Product } from '../src/models';

describe('seed de produtos', () => {
  it('cria pelo menos 10 produtos, com estoques variados e algum esgotado', async () => {
    await seedProducts();

    const stocks = (await Product.findAll()).map((product) => product.stock);
    expect(stocks.length).toBeGreaterThanOrEqual(10);
    expect(new Set(stocks).size).toBeGreaterThan(5);
    expect(stocks).toContain(0);
  });

  it('não duplica nem repõe produtos quando roda de novo', async () => {
    await seedProducts();
    const total = await Product.count();
    await Product.update({ stock: 1 }, { where: { name: 'Arroz branco 5kg' } });

    await seedProducts();

    expect(await Product.count()).toBe(total);
    const rice = await Product.findOne({ where: { name: 'Arroz branco 5kg' } });
    expect(rice?.stock).toBe(1);
  });
});
