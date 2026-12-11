import { Sequelize } from 'sequelize';
import { env } from '../config/env';

export const sequelize = new Sequelize(env.databaseUrl, {
  dialect: 'postgres',
  logging: false,
  define: {
    // Colunas em snake_case no banco (price_cents) e camelCase no código (priceCents)
    underscored: true,
  },
});
