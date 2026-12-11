import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '@/types/api';

export interface CartItem {
  /** Última versão conhecida do produto. O preço aqui é só para exibir: quem cobra é o backend. */
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

const initialState: CartState = { items: [], isOpen: false };

const findItem = (items: CartItem[], productId: number) =>
  items.find((item) => item.product.id === productId);

const limitQuantity = (quantity: number, stock: number) => Math.max(1, Math.min(quantity, stock));

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    itemAdded(state, action: PayloadAction<CartItem>) {
      const { product, quantity } = action.payload;
      if (product.stock === 0) return;

      const item = findItem(state.items, product.id);
      if (item) {
        item.product = product;
        item.quantity = limitQuantity(item.quantity + quantity, product.stock);
      } else {
        state.items.push({ product, quantity: limitQuantity(quantity, product.stock) });
      }
    },
    quantityChanged(state, action: PayloadAction<{ productId: number; quantity: number }>) {
      const item = findItem(state.items, action.payload.productId);
      if (item) item.quantity = limitQuantity(action.payload.quantity, item.product.stock);
    },
    itemRemoved(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.product.id !== action.payload);
    },
    cartRestored(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
    },
    cartCleared(state) {
      state.items = [];
    },
    /**
     * Guarda o preço e o estoque mais recentes. A quantidade não muda sozinha: se passou do
     * estoque, a tela avisa e a pessoa decide (veja selectHasStockProblem).
     */
    productsRefreshed(state, action: PayloadAction<Product[]>) {
      for (const product of action.payload) {
        const item = findItem(state.items, product.id);
        if (item) item.product = product;
      }
    },
    cartOpened(state) {
      state.isOpen = true;
    },
    cartClosed(state) {
      state.isOpen = false;
    },
  },
});

export const {
  itemAdded,
  quantityChanged,
  itemRemoved,
  cartRestored,
  cartCleared,
  productsRefreshed,
  cartOpened,
  cartClosed,
} = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

interface StateWithCart {
  cart: CartState;
}

export const getSubtotalCents = ({ product, quantity }: CartItem) => product.priceCents * quantity;

export const hasStockProblem = ({ product, quantity }: CartItem) => quantity > product.stock;

export const selectCartItems = (state: StateWithCart) => state.cart.items;

export const selectIsCartOpen = (state: StateWithCart) => state.cart.isOpen;

export const selectQuantityInCart = (state: StateWithCart, productId: number) =>
  findItem(state.cart.items, productId)?.quantity ?? 0;

export const selectCartCount = (state: StateWithCart) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

export const selectCartTotalCents = (state: StateWithCart) =>
  state.cart.items.reduce((total, item) => total + getSubtotalCents(item), 0);

export const selectHasStockProblem = (state: StateWithCart) =>
  state.cart.items.some(hasStockProblem);
