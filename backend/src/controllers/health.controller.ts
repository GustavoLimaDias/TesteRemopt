import type { RequestHandler } from 'express';
import { sequelize } from '../database/connection';
import { AppError } from '../errors/app-error';

export const checkHealth: RequestHandler = async (_req, res) => {
  try {
    await sequelize.authenticate();
  } catch {
    throw new AppError(503, 'DATABASE_UNAVAILABLE', 'Banco de dados indisponível');
  }
  res.json({ status: 'ok' });
};
