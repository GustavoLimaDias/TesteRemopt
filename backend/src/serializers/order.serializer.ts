import type { Order } from '../models';

/** Formato de uma compra nas respostas da API. */
export function toOrderResponse(order: Order) {
  return {
    id: order.id,
    createdAt: order.createdAt,
    totalCents: order.totalCents,
    items: (order.items ?? []).map((item) => ({
      productId: item.productId,
      productName: item.product?.name,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      subtotalCents: item.subtotalCents,
    })),
  };
}

export type OrderResponse = ReturnType<typeof toOrderResponse>;
