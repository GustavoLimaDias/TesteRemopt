import { Router } from 'express';
import * as productController from '../controllers/product.controller';

export const productRoutes = Router();

productRoutes.get('/', productController.listProducts);
productRoutes.get('/:id', productController.getProduct);
productRoutes.post('/', productController.createProduct);
productRoutes.put('/:id', productController.updateProduct);
