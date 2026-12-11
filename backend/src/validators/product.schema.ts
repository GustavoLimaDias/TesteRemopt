import { z } from 'zod';
import { MAX_INTEGER, paginationSchema } from './common.schema';

export const listProductsSchema = paginationSchema.extend({
  search: z
    .string('A busca deve ser um texto')
    .trim()
    .max(120, 'A busca é longa demais')
    .optional(),
});

const priceMessage = 'O preço deve ser um número inteiro de centavos maior que zero';
const stockMessage = 'O estoque deve ser um número inteiro a partir de zero';

export const createProductSchema = z.object(
  {
    name: z
      .string('Informe o nome do produto')
      .trim()
      .min(1, 'Informe o nome do produto')
      .max(120, 'O nome deve ter no máximo 120 caracteres'),
    priceCents: z
      .int(priceMessage)
      .positive(priceMessage)
      .max(MAX_INTEGER, 'O preço é alto demais'),
    stock: z.int(stockMessage).min(0, stockMessage).max(MAX_INTEGER, 'O estoque é alto demais'),
  },
  'Envie um JSON com os dados do produto',
);

export const updateProductSchema = createProductSchema
  .partial()
  .refine((fields) => Object.keys(fields).length > 0, 'Envie pelo menos um campo para alterar');

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsSchema>;
