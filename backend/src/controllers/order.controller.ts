import type { RequestHandler } from 'express';
import * as orderService from '../services/order.service';
import { idParamsSchema, paginationSchema } from '../validators/common.schema';
import { createOrderSchema } from '../validators/order.schema';

export const createOrder: RequestHandler = async (req, res) => {
  const { items } = createOrderSchema.parse(req.body);
  const order = await orderService.createOrder(items);
  res.status(201).json(order);
};

export const listOrders: RequestHandler = async (req, res) => {
  const pagination = paginationSchema.parse(req.query);
  res.json(await orderService.listOrders(pagination));
};

export const getOrder: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  res.json(await orderService.getOrder(id));
};
