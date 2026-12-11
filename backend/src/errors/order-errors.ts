import { AppError } from './app-error';

export interface StockShortage {
  productId: number;
  name: string;
  available: number;
  requested: number;
}

export class InsufficientStockError extends AppError {
  constructor(shortages: StockShortage[]) {
    const message = shortages
      .map(
        ({ name, available, requested }) =>
          `Estoque insuficiente para '${name}': disponível ${available}, solicitado ${requested}`,
      )
      .join('; ');
    super(409, 'INSUFFICIENT_STOCK', message, shortages);
  }
}

export class OrderTotalTooLargeError extends AppError {
  constructor() {
    super(400, 'ORDER_TOTAL_TOO_LARGE', 'O valor total da compra passa do limite permitido');
  }
}

export class OrderNotFoundError extends AppError {
  constructor(orderId: number) {
    super(404, 'ORDER_NOT_FOUND', `Compra não encontrada: ${orderId}`, [{ orderId }]);
  }
}
