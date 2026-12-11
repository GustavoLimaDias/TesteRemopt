import { z } from 'zod';
import { paginationSchema } from './common.schema';

export const listProductsSchema = paginationSchema.extend({
  search: z
    .string('A busca deve ser um texto')
    .trim()
    .max(120, 'A busca é longa demais')
    .optional(),
});

export type ListProductsQuery = z.infer<typeof listProductsSchema>;
