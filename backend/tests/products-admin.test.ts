import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { Product } from '../src/models';

let rice: Product;

beforeEach(async () => {
  rice = await Product.create({ name: 'Arroz 5kg', priceCents: 2890, stock: 10 });
});

const invalidFields = [
  ['nome vazio', { name: '   ' }],
  ['nome longo demais', { name: 'a'.repeat(121) }],
  ['preço zero', { priceCents: 0 }],
  ['preço com fração de centavo', { priceCents: 10.5 }],
  ['preço em texto', { priceCents: '1000' }],
  ['estoque negativo', { stock: -1 }],
  ['estoque decimal', { stock: 1.5 }],
] as const;

describe('POST /api/products', () => {
  const validProduct = { name: 'Café 500g', priceCents: 1899, stock: 0 };

  it('cadastra o produto', async () => {
    const response = await request(app).post('/api/products').send(validProduct);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: expect.any(Number), ...validProduct });
    expect(await Product.count()).toBe(2);
  });

  it('responde 409 quando o nome já existe', async () => {
    const response = await request(app)
      .post('/api/products')
      .send({ ...validProduct, name: ' Arroz 5kg ' });

    expect(response.status).toBe(409);
    expect(response.body.error).toMatchObject({
      code: 'PRODUCT_NAME_TAKEN',
      message: "Já existe um produto chamado 'Arroz 5kg'",
    });
  });

  it.each([...invalidFields, ['campo faltando', { stock: undefined }]] as const)(
    'responde 400 para %s',
    async (_description, fields) => {
      const response = await request(app)
        .post('/api/products')
        .send({ ...validProduct, ...fields });

      expect(response.status).toBe(400);
      expect(response.body.error.details[0].field).toBe(Object.keys(fields)[0]);
      expect(await Product.count()).toBe(1);
    },
  );
});

describe('PUT /api/products/:id', () => {
  it('altera só os campos enviados', async () => {
    const response = await request(app).put(`/api/products/${rice.id}`).send({ priceCents: 3190 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Arroz 5kg', priceCents: 3190, stock: 10 });
  });

  it('responde 404 quando o produto não existe', async () => {
    const response = await request(app).put('/api/products/999').send({ stock: 1 });

    expect(response.status).toBe(404);
  });

  it('responde 409 quando o nome é de outro produto', async () => {
    await Product.create({ name: 'Café 500g', priceCents: 1899, stock: 1 });

    const response = await request(app).put(`/api/products/${rice.id}`).send({ name: 'Café 500g' });

    expect(response.status).toBe(409);
  });

  it('responde 400 quando nenhum campo é enviado', async () => {
    const response = await request(app).put(`/api/products/${rice.id}`).send({});

    expect(response.status).toBe(400);
  });

  it.each(invalidFields)('responde 400 para %s', async (_description, fields) => {
    const response = await request(app).put(`/api/products/${rice.id}`).send(fields);

    expect(response.status).toBe(400);
  });
});
