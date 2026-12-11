import { z } from 'zod';

/** Maior valor aceito por uma coluna INTEGER do Postgres. */
export const MAX_INTEGER = 2_147_483_647;

export const idParamsSchema = z.object({
  id: z.coerce
    .number('O id deve ser um número inteiro positivo')
    .int('O id deve ser um número inteiro positivo')
    .positive('O id deve ser um número inteiro positivo')
    .max(MAX_INTEGER, 'O id é grande demais'),
});

const pageMessage = 'A página deve ser um número inteiro a partir de 1';
const limitMessage = 'O limite deve ser um número inteiro entre 1 e 100';

// Parâmetros da URL chegam como texto, por isso o `coerce`.
export const paginationSchema = z.object({
  page: z.coerce.number(pageMessage).int(pageMessage).min(1, pageMessage).default(1),
  limit: z.coerce
    .number(limitMessage)
    .int(limitMessage)
    .min(1, limitMessage)
    .max(100, limitMessage)
    .default(12),
});

export type Pagination = z.infer<typeof paginationSchema>;
