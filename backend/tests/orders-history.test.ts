import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { Product } from '../src/models';
import { postOrder } from './helpers/orders';

let rice: Product;
let coffee: Product;

beforeEach(async () => {
  rice = await Product.create({ name: 'Arroz 5kg', priceCents: 2890, stock: 10 });
  coffee = await Product.create({ name: 'Café 500g', priceCents: 1899, stock: 10 });
});

describe('GET /api/orders', () => {
  it('começa vazio', async () => {
    const response = await request(app).get('/api/orders');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: [],
      meta: { page: 1, limit: 12, total: 0, totalPages: 0 },
    });
  });

  it('lista as compras da mais recente para a mais antiga, com itens', async () => {
    const first = await postOrder({ items: [{ productId: rice.id, quantity: 1 }] });
    const second = await postOrder({
      items: [
        { productId: coffee.id, quantity: 2 },
        { productId: rice.id, quantity: 1 },
      ],
    });

    const response = await request(app).get('/api/orders');

    expect(response.body.data).toEqual([second.body, first.body]);
  });

  it('conta e pagina compras, não itens', async () => {
    const items = [
      { productId: rice.id, quantity: 1 },
      { productId: coffee.id, quantity: 1 },
    ];
    for (let i = 0; i < 3; i++) await postOrder({ items });

    const response = await request(app).get('/api/orders').query({ page: 1, limit: 2 });

    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].items).toHaveLength(2);
    expect(response.body.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });
  });

  it('mantém o preço pago mesmo depois de um reajuste do produto', async () => {
    await postOrder({ items: [{ productId: rice.id, quantity: 1 }] });
    await rice.update({ priceCents: 9999 });

    const response = await request(app).get('/api/orders');

    expect(response.body.data[0].items[0].unitPriceCents).toBe(2890);
    expect(response.body.data[0].totalCents).toBe(2890);
  });
});

describe('GET /api/orders/:id', () => {
  it('devolve a compra', async () => {
    const created = await postOrder({ items: [{ productId: rice.id, quantity: 1 }] });

    const response = await request(app).get(`/api/orders/${created.body.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(created.body);
  });

  it('responde 404 quando a compra não existe', async () => {
    const response = await request(app).get('/api/orders/999');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ORDER_NOT_FOUND');
  });
});
