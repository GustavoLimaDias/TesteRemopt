import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app';
import { sequelize } from '../src/database/connection';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /api/health', () => {
  it('responde ok quando o banco está acessível', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('responde 503 quando o banco está fora do ar', async () => {
    vi.spyOn(sequelize, 'authenticate').mockRejectedValue(new Error('banco fora do ar'));

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });
});

describe('formato dos erros', () => {
  it('responde 404 para rota inexistente', async () => {
    const response = await request(app).get('/api/nao-existe');

    expect(response.status).toBe(404);
    expect(response.body.error).toEqual({
      code: 'ROUTE_NOT_FOUND',
      message: 'Rota não encontrada: GET /api/nao-existe',
      details: [],
    });
  });

  it('responde 400 quando o corpo não é um JSON válido', async () => {
    const response = await request(app)
      .post('/api/orders')
      .set('Content-Type', 'application/json')
      .send('{ "items": [');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });
});
