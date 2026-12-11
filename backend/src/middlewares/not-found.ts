import type { RequestHandler } from 'express';
import { AppError } from '../errors/app-error';

export const notFound: RequestHandler = (req) => {
  throw new AppError(404, 'ROUTE_NOT_FOUND', `Rota não encontrada: ${req.method} ${req.path}`);
};
