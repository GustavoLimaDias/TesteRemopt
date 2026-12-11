import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { selectQuantityInCart } from '@/store/cartSlice';
import { renderWithStore } from '@/test/renderWithStore';
import type { Product } from '@/types/api';
import { ProductCard } from './ProductCard';

const rice: Product = { id: 1, name: 'Arroz 5kg', priceCents: 2890, stock: 3 };
const addButton = () => screen.getByRole('button', { name: 'Adicionar Arroz 5kg ao carrinho' });
const increaseButton = () =>
  screen.getByRole('button', { name: 'Aumentar quantidade de Arroz 5kg' });

describe('ProductCard', () => {
  it('mostra nome, preço e quantidade disponível', () => {
    renderWithStore(<ProductCard product={rice} />);

    expect(screen.getByText('Arroz 5kg')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s28,90/)).toBeInTheDocument();
    expect(screen.getByText('3 disponíveis')).toBeInTheDocument();
    expect(screen.queryByText('Esgotado')).not.toBeInTheDocument();
  });

  it('marca produto sem estoque como esgotado e não deixa adicionar', () => {
    renderWithStore(<ProductCard product={{ ...rice, stock: 0 }} />);

    expect(screen.getByText('Esgotado')).toBeInTheDocument();
    expect(addButton()).toBeDisabled();
  });

  it('adiciona a quantidade escolhida', async () => {
    const store = renderWithStore(<ProductCard product={rice} />);

    await userEvent.click(increaseButton());
    await userEvent.click(addButton());

    expect(selectQuantityInCart(store.getState(), rice.id)).toBe(2);
  });

  it('desabilita o botão quando todo o estoque já está no carrinho', async () => {
    const store = renderWithStore(<ProductCard product={rice} />);
    const quantityInput = screen.getByRole('textbox', { name: 'Quantidade de Arroz 5kg' });

    await userEvent.clear(quantityInput);
    await userEvent.type(quantityInput, '99');
    await userEvent.click(addButton());

    expect(selectQuantityInCart(store.getState(), rice.id)).toBe(3);
    expect(addButton()).toBeDisabled();
  });
});
