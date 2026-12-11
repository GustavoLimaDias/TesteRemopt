import { Router } from 'express';
import { checkHealth } from '../controllers/health.controller';

export const routes = Router();

routes.get('/health', checkHealth);
