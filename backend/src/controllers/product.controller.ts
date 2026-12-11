import type { RequestHandler } from 'express';
import * as productService from '../services/product.service';
import { idParamsSchema } from '../validators/common.schema';
import { listProductsSchema } from '../validators/product.schema';

export const listProducts: RequestHandler = async (req, res) => {
  const query = listProductsSchema.parse(req.query);
  res.json(await productService.listProducts(query));
};

export const getProduct: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  res.json(await productService.getProduct(id));
};
