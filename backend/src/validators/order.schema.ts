import { z } from 'zod';
import { MAX_INTEGER } from './common.schema';

const productIdMessage = 'O id do produto deve ser um número inteiro positivo';
const quantityMessage = 'A quantidade deve ser um número inteiro maior que zero';

// O z.object descarta campos que não estão aqui. Um preço enviado pelo cliente nunca chega ao service.
const orderItemSchema = z.object(
  {
    productId: z
      .int(productIdMessage)
      .positive(productIdMessage)
      .max(MAX_INTEGER, productIdMessage),
    quantity: z
      .int(quantityMessage)
      .positive(quantityMessage)
      .max(MAX_INTEGER, 'A quantidade é grande demais'),
  },
  'Cada item deve ter productId e quantity',
);

export const createOrderSchema = z.object(
  {
    items: z
      .array(orderItemSchema, 'Envie os itens da compra em uma lista chamada "items"')
      .min(1, 'O carrinho está vazio'),
  },
  'Envie um JSON com a lista "items"',
);

export type OrderItemInput = z.infer<typeof orderItemSchema>;
