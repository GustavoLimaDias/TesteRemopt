import { SequelizeStorage, Umzug } from 'umzug';
import { sequelize } from './connection';
import { createProducts } from './migrations/001-create-products';
import { createOrders } from './migrations/002-create-orders';
import { createOrderItems } from './migrations/003-create-order-items';

// O Umzug anota na tabela schema_migrations o que já rodou e executa só o que falta.
const umzug = new Umzug({
  // Novas migrações entram no fim desta lista.
  migrations: [createProducts, createOrders, createOrderItems],
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'schema_migrations' }),
  logger: undefined,
});

export async function runMigrations(): Promise<void> {
  await umzug.up();
}
