import { DataTypes, Op } from 'sequelize';
import type { Migration } from './types';

export const createProducts: Migration = {
  name: '001-create-products',

  up: ({ context: queryInterface }) =>
    queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'products',
        {
          id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
          name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
          price_cents: { type: DataTypes.INTEGER, allowNull: false },
          stock: { type: DataTypes.INTEGER, allowNull: false },
          created_at: { type: DataTypes.DATE, allowNull: false },
          updated_at: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction },
      );
      await queryInterface.addConstraint('products', {
        name: 'products_price_cents_positive',
        type: 'check',
        fields: ['price_cents'],
        where: { price_cents: { [Op.gt]: 0 } },
        transaction,
      });
      // Última linha de defesa: mesmo com um bug no código, o banco recusa estoque negativo.
      await queryInterface.addConstraint('products', {
        name: 'products_stock_not_negative',
        type: 'check',
        fields: ['stock'],
        where: { stock: { [Op.gte]: 0 } },
        transaction,
      });
    }),

  down: ({ context: queryInterface }) => queryInterface.dropTable('products'),
};
