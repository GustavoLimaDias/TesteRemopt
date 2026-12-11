import { describe, expect, it } from 'vitest';
import type { Product } from '@/types/api';
import {
  cartCleared,
  cartReducer,
  itemAdded,
  itemRemoved,
  productsRefreshed,
  quantityChanged,
  selectCartCount,
  selectCartTotalCents,
  selectHasStockProblem,
  selectQuantityInCart,
} from './cartSlice';

const rice: Product = { id: 1, name: 'Arroz 5kg', priceCents: 2890, stock: 5 };
const candy: Product = { id: 2, name: 'Bala', priceCents: 10, stock: 100 };
const gum: Product = { id: 3, name: 'Chiclete', priceCents: 20, stock: 100 };
const soldOut: Product = { id: 4, name: 'Manteiga', priceCents: 1349, stock: 0 };

const emptyCart = cartReducer(undefined, { type: 'init' });
type Action = Parameters<typeof cartReducer>[1];
const cartAfter = (...actions: Action[]) => ({ cart: actions.reduce(cartReducer, emptyCart) });

describe('adicionar ao carrinho', () => {
  it('adiciona com a quantidade escolhida', () => {
    const state = cartAfter(itemAdded({ product: rice, quantity: 2 }));

    expect(state.cart.items).toEqual([{ product: rice, quantity: 2 }]);
  });

  it('soma a quantidade quando o produto já está no carrinho', () => {
    const state = cartAfter(
      itemAdded({ product: rice, quantity: 2 }),
      itemAdded({ product: rice, quantity: 1 }),
    );

    expect(state.cart.items).toHaveLength(1);
    expect(selectQuantityInCart(state, rice.id)).toBe(3);
  });

  it('não passa do estoque, nem somando várias vezes', () => {
    const state = cartAfter(
      itemAdded({ product: rice, quantity: 4 }),
      itemAdded({ product: rice, quantity: 4 }),
    );

    expect(selectQuantityInCart(state, rice.id)).toBe(5);
  });

  it('ignora produto esgotado', () => {
    const state = cartAfter(itemAdded({ product: soldOut, quantity: 1 }));

    expect(state.cart.items).toEqual([]);
  });
});

describe('alterar quantidade', () => {
  it.each([
    ['dentro do estoque', 3, 3],
    ['acima do estoque', 99, 5],
    ['abaixo de um', 0, 1],
  ])('%s', (_description, quantity, expected) => {
    const state = cartAfter(
      itemAdded({ product: rice, quantity: 2 }),
      quantityChanged({ productId: rice.id, quantity }),
    );

    expect(selectQuantityInCart(state, rice.id)).toBe(expected);
  });
});

describe('remover do carrinho', () => {
  it('tira só o produto escolhido', () => {
    const state = cartAfter(
      itemAdded({ product: rice, quantity: 1 }),
      itemAdded({ product: candy, quantity: 1 }),
      itemRemoved(rice.id),
    );

    expect(state.cart.items.map((item) => item.product.id)).toEqual([candy.id]);
  });
});

describe('esvaziar o carrinho', () => {
  it('remove todos os itens', () => {
    const state = cartAfter(itemAdded({ product: rice, quantity: 1 }), cartCleared());

    expect(state.cart.items).toEqual([]);
  });
});

describe('quando a API informa dados novos de um produto', () => {
  it('atualiza preço e estoque, mas mantém a quantidade que a pessoa escolheu', () => {
    const state = cartAfter(
      itemAdded({ product: rice, quantity: 4 }),
      productsRefreshed([{ ...rice, priceCents: 3000, stock: 2 }]),
    );

    expect(state.cart.items).toEqual([
      { product: { ...rice, priceCents: 3000, stock: 2 }, quantity: 4 },
    ]);
  });

  it('acusa problema de estoque até a pessoa ajustar a quantidade', () => {
    const outdated = cartAfter(
      itemAdded({ product: rice, quantity: 4 }),
      productsRefreshed([{ ...rice, stock: 2 }]),
    );
    const adjusted = {
      cart: cartReducer(outdated.cart, quantityChanged({ productId: rice.id, quantity: 2 })),
    };

    expect(selectHasStockProblem(outdated)).toBe(true);
    expect(selectHasStockProblem(adjusted)).toBe(false);
  });

  it('não coloca no carrinho um produto que não estava lá', () => {
    const state = cartAfter(productsRefreshed([rice]));

    expect(state.cart.items).toEqual([]);
  });
});

describe('totais', () => {
  it('soma em centavos, sem erro de arredondamento', () => {
    const state = cartAfter(
      itemAdded({ product: candy, quantity: 1 }),
      itemAdded({ product: gum, quantity: 1 }),
    );

    expect(selectCartTotalCents(state)).toBe(30);
  });

  it('conta unidades, não produtos diferentes', () => {
    const state = cartAfter(
      itemAdded({ product: rice, quantity: 2 }),
      itemAdded({ product: candy, quantity: 3 }),
    );

    expect(selectCartCount(state)).toBe(5);
  });
});
