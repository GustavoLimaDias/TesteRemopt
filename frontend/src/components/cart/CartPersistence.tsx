import { useEffect } from 'react';
import { cartRestored, selectCartItems } from '@/store/cartSlice';
import { loadCart, saveCart } from '@/store/cartStorage';
import { useAppStore } from '@/store/hooks';
import { refreshCart } from '@/store/refreshCart';

/**
 * Mantém o carrinho depois de recarregar a página.
 * A leitura acontece num efeito, depois da primeira renderização: o servidor não tem localStorage
 * e renderiza o carrinho vazio, então o navegador precisa começar igual para o React não acusar erro.
 */
export function CartPersistence() {
  const store = useAppStore();

  useEffect(() => {
    store.dispatch(cartRestored(loadCart()));
    // O estoque pode ter mudado desde a última visita.
    void store.dispatch(refreshCart());

    return store.subscribe(() => saveCart(selectCartItems(store.getState())));
  }, [store]);

  return null;
}
