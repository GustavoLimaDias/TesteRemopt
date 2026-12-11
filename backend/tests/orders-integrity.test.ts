import { describe, expect, it } from 'vitest';
import { Order, Product } from '../src/models';
import { postOrder, stockOf } from './helpers/orders';

describe('arredondamento', () => {
  it('R$ 0,10 + R$ 0,20 dá exatamente R$ 0,30', async () => {
    const candy = await Product.create({ name: 'Bala', priceCents: 10, stock: 5 });
    const gum = await Product.create({ name: 'Chiclete', priceCents: 20, stock: 5 });

    const response = await postOrder({
      items: [
        { productId: candy.id, quantity: 1 },
        { productId: gum.id, quantity: 1 },
      ],
    });

    expect(response.body.totalCents).toBe(30);
    expect((await Order.findOne())?.totalCents).toBe(30);
  });
});

describe('compras simultâneas', () => {
  it('com 1 unidade em estoque, só uma de duas compras é aceita', async () => {
    // Uma rodada só poderia passar por sorte, se as requisições não se cruzassem no tempo.
    for (let round = 1; round <= 10; round++) {
      const product = await Product.create({
        name: `Último pão ${round}`,
        priceCents: 75,
        stock: 1,
      });
      const body = { items: [{ productId: product.id, quantity: 1 }] };

      const responses = await Promise.all([postOrder(body), postOrder(body)]);

      expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
      expect(await stockOf(product)).toBe(0);
      expect(await Order.count()).toBe(round);
    }
  });

  it('com 5 unidades e 20 compras, vende exatamente 5', async () => {
    const product = await Product.create({ name: 'Ovos', priceCents: 1290, stock: 5 });
    const body = { items: [{ productId: product.id, quantity: 1 }] };

    const responses = await Promise.all(Array.from({ length: 20 }, () => postOrder(body)));

    expect(responses.filter(({ status }) => status === 201)).toHaveLength(5);
    expect(responses.filter(({ status }) => status === 409)).toHaveLength(15);
    expect(await stockOf(product)).toBe(0);
    expect(await Order.count()).toBe(5);
  });

  it('carrinhos com os mesmos produtos em ordem inversa não travam um ao outro', async () => {
    const milk = await Product.create({ name: 'Leite', priceCents: 549, stock: 20 });
    const bread = await Product.create({ name: 'Pão', priceCents: 75, stock: 20 });
    const milkItem = { productId: milk.id, quantity: 1 };
    const breadItem = { productId: bread.id, quantity: 1 };

    const responses = await Promise.all(
      Array.from({ length: 20 }, (_, index) =>
        postOrder({ items: index % 2 === 0 ? [milkItem, breadItem] : [breadItem, milkItem] }),
      ),
    );

    expect(responses.every(({ status }) => status === 201)).toBe(true);
    expect(await stockOf(milk)).toBe(0);
    expect(await stockOf(bread)).toBe(0);
  });
});
