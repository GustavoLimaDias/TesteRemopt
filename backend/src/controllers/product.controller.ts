import type { RequestHandler } from 'express';
import * as productService from '../services/product.service';
import { idParamsSchema } from '../validators/common.schema';
import {
  createProductSchema,
  listProductsSchema,
  updateProductSchema,
} from '../validators/product.schema';

export const listProducts: RequestHandler = async (req, res) => {
  const query = listProductsSchema.parse(req.query);
  res.json(await productService.listProducts(query));
};

export const getProduct: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  res.json(await productService.getProduct(id));
};

export const createProduct: RequestHandler = async (req, res) => {
  const input = createProductSchema.parse(req.body);
  res.status(201).json(await productService.createProduct(input));
};

export const updateProduct: RequestHandler = async (req, res) => {
  const { id } = idParamsSchema.parse(req.params);
  const input = updateProductSchema.parse(req.body);
  res.json(await productService.updateProduct(id, input));
};
