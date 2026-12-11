import { Router } from 'express';
import { checkHealth } from '../controllers/health.controller';
import { orderRoutes } from './order.routes';
import { productRoutes } from './product.routes';

export const routes = Router();

routes.get('/health', checkHealth);
routes.use('/products', productRoutes);
routes.use('/orders', orderRoutes);
