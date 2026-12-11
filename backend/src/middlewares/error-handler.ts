import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error';

/** Único lugar que transforma erros em resposta, sempre no formato { error: { code, message, details } }. */
// O Express só reconhece um middleware de erro se ele tiver quatro parâmetros.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  const { status, code, message, details } = toAppError(error);
  res.status(status).json({ error: { code, message, details } });
};

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) return fromZodError(error);
  if (isRequestError(error)) return fromRequestError(error);

  // O detalhe de um erro inesperado fica só no log, nunca na resposta.
  console.error(error);
  return new AppError(500, 'INTERNAL_ERROR', 'Erro interno. Tente novamente em instantes.');
}

function fromZodError(error: ZodError): AppError {
  const details = error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  const message = details[0]?.message ?? 'Dados inválidos';
  return new AppError(400, 'VALIDATION_ERROR', message, details);
}

/** Erros que o próprio Express gera ao ler a requisição (JSON malformado, corpo grande demais...). */
interface RequestError extends Error {
  status: number;
  type?: string;
}

function isRequestError(error: unknown): error is RequestError {
  return (
    error instanceof Error &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  );
}

function fromRequestError(error: RequestError): AppError {
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'O corpo da requisição não é um JSON válido');
  }
  return new AppError(error.status, 'BAD_REQUEST', 'Requisição inválida');
}
