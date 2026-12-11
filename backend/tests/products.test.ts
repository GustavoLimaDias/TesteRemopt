import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { Product } from '../src/models';

beforeEach(async () => {
  await Product.bulkCreate([
    { name: 'Café torrado 500g', priceCents: 1899, stock: 5 },
    { name: 'Arroz branco 5kg', priceCents: 2890, stock: 10 },
    { name: 'Arroz integral 1kg', priceCents: 990, stock: 0 },
    { name: 'Suco 100% uva', priceCents: 1250, stock: 7 },
  ]);
});

const namesOf = (body: { data: { name: string }[] }) => body.data.map((product) => product.name);

describe('GET /api/products', () => {
  it('lista os produtos em ordem alfabética com preço em centavos e estoque', async () => {
    const response = await request(app).get('/api/products');

    expect(response.status).toBe(200);
    expect(namesOf(response.body)).toEqual([
      'Arroz branco 5kg',
      'Arroz integral 1kg',
      'Café torrado 500g',
      'Suco 100% uva',
    ]);
    expect(response.body.data[0]).toMatchObject({ id: 2, priceCents: 2890, stock: 10 });
    expect(response.body.meta).toEqual({ page: 1, limit: 12, total: 4, totalPages: 1 });
  });

  it('busca por parte do nome sem diferenciar maiúsculas', async () => {
    const response = await request(app).get('/api/products').query({ search: 'ARROZ' });

    expect(namesOf(response.body)).toEqual(['Arroz branco 5kg', 'Arroz integral 1kg']);
    expect(response.body.meta.total).toBe(2);
  });

  it('trata % como texto comum, e não como curinga do SQL', async () => {
    const response = await request(app).get('/api/products').query({ search: '%' });

    expect(namesOf(response.body)).toEqual(['Suco 100% uva']);
  });

  it('divide os resultados em páginas', async () => {
    const response = await request(app).get('/api/products').query({ page: 2, limit: 3 });

    expect(namesOf(response.body)).toEqual(['Suco 100% uva']);
    expect(response.body.meta).toEqual({ page: 2, limit: 3, total: 4, totalPages: 2 });
  });

  it.each([{ page: 0 }, { page: 'abc' }, { limit: 0 }, { limit: 101 }])(
    'recusa paginação inválida: %o',
    async (query) => {
      const response = await request(app).get('/api/products').query(query);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    },
  );
});

describe('GET /api/products/:id', () => {
  it('devolve o produto', async () => {
    const response = await request(app).get('/api/products/1');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: 1, name: 'Café torrado 500g' });
  });

  it('responde 404 quando o produto não existe', async () => {
    const response = await request(app).get('/api/products/999');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PRODUCT_NOT_FOUND');
  });

  it('responde 400 quando o id não é um inteiro positivo', async () => {
    const response = await request(app).get('/api/products/abc');

    expect(response.status).toBe(400);
  });
});
