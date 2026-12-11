import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from './cartSlice';
import { loadCart, saveCart } from './cartStorage';

const items: CartItem[] = [
  { product: { id: 1, name: 'Arroz 5kg', priceCents: 2890, stock: 5 }, quantity: 2 },
];

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('carrinho no localStorage', () => {
  it('devolve o que foi salvo', () => {
    saveCart(items);

    expect(loadCart()).toEqual(items);
  });

  it('devolve vazio quando nada foi salvo', () => {
    expect(loadCart()).toEqual([]);
  });

  it.each([
    ['texto que não é JSON', '{quebrado'],
    ['formato desconhecido', '{"a":1}'],
    ['item sem produto', '[{"quantity":1}]'],
    ['quantidade inválida', JSON.stringify([{ ...items[0], quantity: -3 }])],
  ])('ignora conteúdo inválido: %s', (_description, content) => {
    localStorage.setItem('mercado:carrinho', content);

    expect(loadCart()).toEqual([]);
  });

  it('não quebra quando o navegador bloqueia o localStorage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });

    expect(() => saveCart(items)).not.toThrow();
  });
});
