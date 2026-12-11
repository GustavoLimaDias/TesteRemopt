import { DataTypes, Op } from 'sequelize';
import type { Migration } from './types';

export const createOrderItems: Migration = {
  name: '003-create-order-items',

  up: ({ context: queryInterface }) =>
    queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'order_items',
        {
          id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
          order_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'orders', key: 'id' },
            onDelete: 'CASCADE',
          },
          product_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'products', key: 'id' },
            // Produto já vendido não pode ser apagado: o histórico depende dele.
            onDelete: 'RESTRICT',
          },
          quantity: { type: DataTypes.INTEGER, allowNull: false },
          unit_price_cents: { type: DataTypes.INTEGER, allowNull: false },
          subtotal_cents: { type: DataTypes.INTEGER, allowNull: false },
          created_at: { type: DataTypes.DATE, allowNull: false },
          updated_at: { type: DataTypes.DATE, allowNull: false },
        },
        { transaction },
      );
      await queryInterface.addConstraint('order_items', {
        name: 'order_items_quantity_positive',
        type: 'check',
        fields: ['quantity'],
        where: { quantity: { [Op.gt]: 0 } },
        transaction,
      });
      await queryInterface.addIndex('order_items', ['order_id'], { transaction });
    }),

  down: ({ context: queryInterface }) => queryInterface.dropTable('order_items'),
};
