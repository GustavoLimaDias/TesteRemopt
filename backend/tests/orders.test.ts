import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app';
import { Order, OrderItem, Product } from '../src/models';
import { postOrder, snapshotDatabase, stockOf } from './helpers/orders';

let rice: Product;
let coffee: Product;

beforeEach(async () => {
  rice = await Product.create({ name: 'Arroz 5kg', priceCents: 2890, stock: 10 });
  coffee = await Product.create({ name: 'Café 500g', priceCents: 1899, stock: 2 });
});

describe('compra com sucesso', () => {
  it('responde 201 com itens, preço unitário, subtotal e total', async () => {
    const response = await postOrder({
      items: [
        { productId: rice.id, quantity: 3 },
        { productId: coffee.id, quantity: 1 },
      ],
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(Number),
      createdAt: expect.any(String),
      totalCents: 10569,
      items: [
        {
          productId: rice.id,
          productName: 'Arroz 5kg',
          quantity: 3,
          unitPriceCents: 2890,
          subtotalCents: 8670,
        },
        {
          productId: coffee.id,
          productName: 'Café 500g',
          quantity: 1,
          unitPriceCents: 1899,
          subtotalCents: 1899,
        },
      ],
    });
  });

  it('registra a compra no banco e diminui o estoque', async () => {
    const response = await postOrder({ items: [{ productId: rice.id, quantity: 3 }] });

    const order = await Order.findByPk(response.body.id);
    const items = await OrderItem.findAll({ where: { orderId: response.body.id } });
    expect(order?.totalCents).toBe(8670);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ productId: rice.id, quantity: 3, unitPriceCents: 2890 });
    expect(await stockOf(rice)).toBe(7);
    expect(await stockOf(coffee)).toBe(2);
  });

  it('permite comprar exatamente todo o estoque', async () => {
    const response = await postOrder({ items: [{ productId: coffee.id, quantity: 2 }] });

    expect(response.status).toBe(201);
    expect(await stockOf(coffee)).toBe(0);
  });

  it('ignora preço e total enviados pelo cliente', async () => {
    const response = await postOrder({
      totalCents: 1,
      items: [{ productId: rice.id, quantity: 1, unitPriceCents: 1, priceCents: 1 }],
    });

    expect(response.status).toBe(201);
    expect(response.body.totalCents).toBe(2890);
    expect(response.body.items[0].unitPriceCents).toBe(2890);
  });

  it('agrupa itens repetidos do mesmo produto', async () => {
    const response = await postOrder({
      items: [
        { productId: rice.id, quantity: 2 },
        { productId: rice.id, quantity: 3 },
      ],
    });

    expect(response.status).toBe(201);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].quantity).toBe(5);
    expect(await stockOf(rice)).toBe(5);
  });
});

describe('compra recusada por falta de estoque', () => {
  it('responde 409, diz qual produto faltou e não altera nada no banco', async () => {
    const before = await snapshotDatabase();

    const response = await postOrder({
      items: [
        { productId: rice.id, quantity: 1 }, // este tem estoque, mas também não pode mudar
        { productId: coffee.id, quantity: 3 },
      ],
    });

    expect(response.status).toBe(409);
    expect(response.body.error).toEqual({
      code: 'INSUFFICIENT_STOCK',
      message: "Estoque insuficiente para 'Café 500g': disponível 2, solicitado 3",
      details: [{ productId: coffee.id, name: 'Café 500g', available: 2, requested: 3 }],
    });
    expect(await snapshotDatabase()).toEqual(before);
  });

  it('lista todos os produtos com problema', async () => {
    const response = await postOrder({
      items: [
        { productId: rice.id, quantity: 11 },
        { productId: coffee.id, quantity: 3 },
      ],
    });

    expect(response.status).toBe(409);
    expect(response.body.error.details).toHaveLength(2);
    expect(response.body.error.message).toContain('Arroz 5kg');
    expect(response.body.error.message).toContain('Café 500g');
  });

  it('soma itens repetidos antes de conferir o estoque', async () => {
    const before = await snapshotDatabase();

    const response = await postOrder({
      items: [
        { productId: coffee.id, quantity: 2 },
        { productId: coffee.id, quantity: 1 },
      ],
    });

    expect(response.status).toBe(409);
    expect(await snapshotDatabase()).toEqual(before);
  });
});

describe('compra com dados inválidos', () => {
  it.each([
    ['carrinho vazio', { items: [] }],
    ['corpo sem items', {}],
    ['items que não é lista', { items: 'arroz' }],
    ['quantidade zero', { items: [{ productId: 1, quantity: 0 }] }],
    ['quantidade negativa', { items: [{ productId: 1, quantity: -1 }] }],
    ['quantidade decimal', { items: [{ productId: 1, quantity: 1.5 }] }],
    ['quantidade em texto', { items: [{ productId: 1, quantity: '2' }] }],
    ['quantidade ausente', { items: [{ productId: 1 }] }],
    ['produto ausente', { items: [{ quantity: 1 }] }],
    ['id de produto inválido', { items: [{ productId: -1, quantity: 1 }] }],
    [
      'um item válido e outro inválido',
      {
        items: [
          { productId: 1, quantity: 1 },
          { productId: 2, quantity: 0 },
        ],
      },
    ],
  ])('responde 400 para %s, sem alterar o banco', async (_description, body) => {
    const before = await snapshotDatabase();

    const response = await postOrder(body);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.message).not.toBe('');
    expect(await snapshotDatabase()).toEqual(before);
  });

  it('responde 400 quando a requisição não tem corpo', async () => {
    const response = await request(app).post('/api/orders');

    expect(response.status).toBe(400);
  });

  it('responde 404 quando um produto não existe, sem alterar o banco', async () => {
    const before = await snapshotDatabase();

    const response = await postOrder({
      items: [
        { productId: rice.id, quantity: 1 },
        { productId: 999, quantity: 1 },
      ],
    });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PRODUCT_NOT_FOUND');
    expect(response.body.error.details).toEqual([{ productId: 999 }]);
    expect(await snapshotDatabase()).toEqual(before);
  });

  it('responde 400 quando o total não cabe na coluna do banco', async () => {
    const gold = await Product.create({ name: 'Ouro', priceCents: 2_000_000_000, stock: 5 });
    const before = await snapshotDatabase();

    const response = await postOrder({ items: [{ productId: gold.id, quantity: 2 }] });

    expect(response.status).toBe(400);
    expect(await snapshotDatabase()).toEqual(before);
  });
});

describe('falha inesperada no meio da compra', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('desfaz a compra já criada e responde 500 sem expor detalhes', async () => {
    const before = await snapshotDatabase();
    vi.spyOn(OrderItem, 'bulkCreate').mockRejectedValue(new Error('senha do banco: 123'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await postOrder({ items: [{ productId: rice.id, quantity: 1 }] });

    expect(response.status).toBe(500);
    expect(JSON.stringify(response.body)).not.toContain('senha');
    expect(await snapshotDatabase()).toEqual(before);
  });
});
