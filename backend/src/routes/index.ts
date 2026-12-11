import { Router } from 'express';
import { checkHealth } from '../controllers/health.controller';
import { productRoutes } from './product.routes';

export const routes = Router();

routes.get('/health', checkHealth);
routes.use('/products', productRoutes);
