import { DataTypes, Op } from 'sequelize';
import type { Migration } from './types';

export const createOrders: Migration = {
  name: '002-create-orders',

  up: ({ context: queryInterface }) =>
    queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'orders',
        {
          id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
          total_cents: { type: DataTypes.INTEGER, allowNull: false },
          created_at: { type: DataTypes.DATE, allowNull: false },
          updated_at: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction },
      );
      await queryInterface.addConstraint('orders', {
        name: 'orders_total_cents_positive',
        type: 'check',
        fields: ['total_cents'],
        where: { total_cents: { [Op.gt]: 0 } },
        transaction,
      });
    }),

  down: ({ context: queryInterface }) => queryInterface.dropTable('orders'),
};
