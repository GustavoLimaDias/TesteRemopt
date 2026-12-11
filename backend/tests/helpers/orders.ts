import request from 'supertest';
import { app } from '../../src/app';
import { Order, OrderItem, Product } from '../../src/models';

/** `async` para a requisição sair na hora: o Supertest sozinho só envia quando alguém dá `await`. */
export async function postOrder(body: unknown) {
  return request(app)
    .post('/api/orders')
    .send(body as object);
}

export async function stockOf(product: Product): Promise<number> {
  await product.reload();
  return product.stock;
}

/** Retrato do banco, para provar que uma compra recusada não mudou nada. */
export async function snapshotDatabase() {
  const products = await Product.findAll({ order: [['id', 'ASC']], raw: true });
  return { products, orders: await Order.count(), orderItems: await OrderItem.count() };
}
