import type { RequestHandler } from 'express';
import * as orderService from '../services/order.service';
import { createOrderSchema } from '../validators/order.schema';

export const createOrder: RequestHandler = async (req, res) => {
  const { items } = createOrderSchema.parse(req.body);
  const order = await orderService.createOrder(items);
  res.status(201).json(order);
};
