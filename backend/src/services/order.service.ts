import type { Transaction } from 'sequelize';
import { sequelize } from '../database/connection';
import {
  InsufficientStockError,
  OrderNotFoundError,
  OrderTotalTooLargeError,
} from '../errors/order-errors';
import { ProductNotFoundError } from '../errors/product-errors';
import { Order, OrderItem, Product } from '../models';
import { toOrderResponse, type OrderResponse } from '../serializers/order.serializer';
import { buildPageMeta, toLimitOffset } from '../utils/pagination';
import { MAX_INTEGER, type Pagination } from '../validators/common.schema';
import type { OrderItemInput } from '../validators/order.schema';

/** Quantidade pedida de cada produto: productId -> quantity. */
type RequestedQuantities = Map<number, number>;

const withItems = {
  include: [{ model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }],
};

interface OrderLine {
  product: Product;
  quantity: number;
  subtotalCents: number;
}

/**
 * Finaliza uma compra. É tudo ou nada: qualquer erro lançado dentro da transação
 * faz o Sequelize dar rollback, e nem a compra nem o estoque mudam.
 */
export async function createOrder(items: OrderItemInput[]): Promise<OrderResponse> {
  const requested = groupByProduct(items);

  return sequelize.transaction(async (transaction) => {
    const products = await lockProducts([...requested.keys()], transaction);
    assertAllProductsExist(requested, products);

    const lines = buildLines(requested, products);
    assertEnoughStock(lines);

    const order = await saveOrder(lines, transaction);
    await decreaseStock(lines, transaction);

    return toOrderResponse(order);
  });
}

export async function listOrders(pagination: Pagination) {
  const { rows, count } = await Order.findAndCountAll({
    ...withItems,
    // Sem o distinct, uma compra com três itens contaria como três compras.
    distinct: true,
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
      ['items', 'id', 'ASC'],
    ],
    ...toLimitOffset(pagination),
  });

  return { data: rows.map(toOrderResponse), meta: buildPageMeta(pagination, count) };
}

export async function getOrder(id: number): Promise<OrderResponse> {
  const order = await Order.findByPk(id, { ...withItems, order: [['items', 'id', 'ASC']] });
  if (!order) throw new OrderNotFoundError(id);
  return toOrderResponse(order);
}

/** Junta itens repetidos, para conferir o estoque contra a soma e não contra cada um isolado. */
function groupByProduct(items: OrderItemInput[]): RequestedQuantities {
  const requested: RequestedQuantities = new Map();
  for (const { productId, quantity } of items) {
    requested.set(productId, (requested.get(productId) ?? 0) + quantity);
  }
  return requested;
}

/**
 * SELECT ... FOR UPDATE: outra compra dos mesmos produtos espera aqui até esta transação
 * terminar e só então lê o estoque, já atualizado.
 * A ordem por id evita deadlock: todas as compras travam os produtos na mesma sequência.
 */
function lockProducts(productIds: number[], transaction: Transaction): Promise<Product[]> {
  return Product.findAll({
    where: { id: productIds },
    order: [['id', 'ASC']],
    lock: transaction.LOCK.UPDATE,
    transaction,
  });
}

function assertAllProductsExist(requested: RequestedQuantities, products: Product[]): void {
  const foundIds = new Set(products.map((product) => product.id));
  const missingIds = [...requested.keys()].filter((id) => !foundIds.has(id));
  if (missingIds.length > 0) throw new ProductNotFoundError(missingIds);
}

/** O preço vem sempre do banco. Como são centavos inteiros, a conta não tem erro de arredondamento. */
function buildLines(requested: RequestedQuantities, products: Product[]): OrderLine[] {
  return products.map((product) => {
    const quantity = requested.get(product.id) ?? 0;
    return { product, quantity, subtotalCents: product.priceCents * quantity };
  });
}

function assertEnoughStock(lines: OrderLine[]): void {
  const shortages = lines
    .filter(({ product, quantity }) => quantity > product.stock)
    .map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      available: product.stock,
      requested: quantity,
    }));
  if (shortages.length > 0) throw new InsufficientStockError(shortages);
}

async function saveOrder(lines: OrderLine[], transaction: Transaction): Promise<Order> {
  const totalCents = lines.reduce((total, line) => total + line.subtotalCents, 0);
  if (totalCents > MAX_INTEGER) throw new OrderTotalTooLargeError();

  const order = await Order.create({ totalCents }, { transaction });
  await OrderItem.bulkCreate(
    lines.map(({ product, quantity, subtotalCents }) => ({
      orderId: order.id,
      productId: product.id,
      quantity,
      unitPriceCents: product.priceCents,
      subtotalCents,
    })),
    { transaction },
  );

  return order.reload({ ...withItems, order: [['items', 'id', 'ASC']], transaction });
}

async function decreaseStock(lines: OrderLine[], transaction: Transaction): Promise<void> {
  for (const { product, quantity } of lines) {
    await product.decrement('stock', { by: quantity, transaction });
  }
}
