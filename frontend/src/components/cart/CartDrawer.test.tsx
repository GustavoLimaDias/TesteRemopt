import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cartOpened, itemAdded, selectCartItems } from '@/store/cartSlice';
import { renderWithStore } from '@/test/renderWithStore';
import type { Product } from '@/types/api';
import { CartDrawer } from './CartDrawer';

const coffee: Product = { id: 5, name: 'Café 500g', priceCents: 1899, stock: 4 };

/** Simula a API: POST devolve `checkout`; GET devolve o produto com o estoque atual. */
function mockApi(checkout: { status: number; body: unknown }, currentProduct = coffee) {
  const requests: { method: string; body: unknown }[] = [];
  vi.stubGlobal('fetch', async (request: Request) => {
    const isCheckout = request.method === 'POST';
    requests.push({ method: request.method, body: isCheckout ? await request.json() : null });
    return isCheckout
      ? Response.json(checkout.body, { status: checkout.status })
      : Response.json(currentProduct);
  });
  return requests;
}

function renderCartWithCoffee(quantity: number) {
  const store = renderWithStore(<CartDrawer />);
  act(() => {
    store.dispatch(itemAdded({ product: coffee, quantity }));
    store.dispatch(cartOpened());
  });
  return store;
}

const checkout = () => userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('finalizar compra', () => {
  it('envia só produto e quantidade, confirma o total da API e esvazia o carrinho', async () => {
    const requests = mockApi({
      status: 201,
      body: { id: 42, createdAt: '2026-03-05T23:07:00.000Z', totalCents: 3798, items: [] },
    });
    const store = renderCartWithCoffee(2);

    await checkout();

    expect(await screen.findByText('Compra finalizada')).toBeInTheDocument();
    expect(screen.getByText(/Pedido nº 42/)).toHaveTextContent(/R\$\s37,98/);
    expect(selectCartItems(store.getState())).toEqual([]);
    expect(requests).toEqual([
      { method: 'POST', body: { items: [{ productId: 5, quantity: 2 }] } },
    ]);
  });

  it('com estoque insuficiente, diz qual produto faltou e mantém o carrinho', async () => {
    const message = "Estoque insuficiente para 'Café 500g': disponível 1, solicitado 3";
    mockApi(
      { status: 409, body: { error: { code: 'INSUFFICIENT_STOCK', message, details: [] } } },
      { ...coffee, stock: 1 },
    );
    const store = renderCartWithCoffee(3);

    await checkout();

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(await screen.findByText(/Resta só 1 no estoque/)).toBeInTheDocument();
    expect(selectCartItems(store.getState())[0]?.quantity).toBe(3);
    expect(screen.getByRole('button', { name: 'Finalizar compra' })).toBeDisabled();
  });
});
