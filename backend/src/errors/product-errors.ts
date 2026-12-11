import { AppError } from './app-error';

export class ProductNotFoundError extends AppError {
  constructor(productIds: number[]) {
    const ids = productIds.join(', ');
    const message =
      productIds.length === 1
        ? `Produto não encontrado: ${ids}`
        : `Produtos não encontrados: ${ids}`;
    super(
      404,
      'PRODUCT_NOT_FOUND',
      message,
      productIds.map((productId) => ({ productId })),
    );
  }
}

export class ProductNameTakenError extends AppError {
  constructor(name: string) {
    super(409, 'PRODUCT_NAME_TAKEN', `Já existe um produto chamado '${name}'`, [{ field: 'name' }]);
  }
}
