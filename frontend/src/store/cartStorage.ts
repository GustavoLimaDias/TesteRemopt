import type { CartItem } from './cartSlice';

const STORAGE_KEY = 'mercado:carrinho';

export function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Navegação privada ou armazenamento cheio: o carrinho segue funcionando, só não é salvo.
  }
}

export function loadCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

/** A pessoa pode editar o localStorage, ou ele pode ter um formato antigo, então nada é presumido. */
function isCartItem(value: unknown): value is CartItem {
  const { product, quantity } = (value ?? {}) as Partial<CartItem>;
  return (
    isPositiveInteger(quantity) &&
    isPositiveInteger(product?.id) &&
    isPositiveInteger(product?.priceCents) &&
    typeof product?.name === 'string' &&
    typeof product.stock === 'number'
  );
}

function isPositiveInteger(value: unknown): boolean {
  return Number.isInteger(value) && Number(value) > 0;
}
