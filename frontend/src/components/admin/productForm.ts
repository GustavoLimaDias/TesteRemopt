import type { Product, ProductInput } from '@/types/api';
import { centsToInput, parseReaisToCents } from '@/utils/money';

/** O que está digitado nos campos, sempre como texto. */
export interface ProductFormValues {
  name: string;
  price: string;
  stock: string;
}

type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export function toFormValues(product?: Product): ProductFormValues {
  if (!product) return { name: '', price: '', stock: '' };
  return {
    name: product.name,
    price: centsToInput(product.priceCents),
    stock: String(product.stock),
  };
}

export function validateProductForm(values: ProductFormValues): {
  input: ProductInput | null;
  errors: ProductFormErrors;
} {
  const errors: ProductFormErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = 'Informe o nome do produto';

  const priceCents = parseReaisToCents(values.price);
  if (!priceCents) errors.price = 'Informe um valor maior que zero, como 12,34';

  const isStockValid = /^\d+$/.test(values.stock.trim());
  if (!isStockValid) errors.stock = 'Informe um número inteiro, a partir de zero';

  if (!name || !priceCents || !isStockValid) return { input: null, errors };
  return { input: { name, priceCents, stock: Number(values.stock) }, errors };
}

/** Enviar o estoque sem ele ter sido editado apagaria o efeito de uma venda feita nesse meio-tempo. */
export function getChangedFields(product: Product, input: ProductInput): Partial<ProductInput> {
  return {
    ...(input.name !== product.name && { name: input.name }),
    ...(input.priceCents !== product.priceCents && { priceCents: input.priceCents }),
    ...(input.stock !== product.stock && { stock: input.stock }),
  };
}
