export interface Product {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
}

/** Campos que a administração pode cadastrar e editar. */
export type ProductInput = Pick<Product, 'name' | 'priceCents' | 'stock'>;

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
}

export interface Order {
  id: number;
  createdAt: string;
  totalCents: number;
  items: OrderItem[];
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiErrorBody {
  error: { code: string; message: string; details: unknown[] };
}
