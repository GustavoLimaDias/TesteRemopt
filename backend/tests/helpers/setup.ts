import { afterAll, beforeAll, beforeEach } from 'vitest';
import { sequelize } from '../../src/database/connection';
import { runMigrations } from '../../src/database/migrate';

beforeAll(async () => {
  await runMigrations();
});

// Cada teste começa com as tabelas vazias e cria só os dados de que precisa.
beforeEach(async () => {
  await sequelize.query('TRUNCATE order_items, orders, products RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await sequelize.close();
});
