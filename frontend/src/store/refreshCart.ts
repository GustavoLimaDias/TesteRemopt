import type { Product } from '@/types/api';
import type { AppThunk } from '.';
import { api } from './api';
import { productsRefreshed, selectCartItems } from './cartSlice';

/** Busca na API o preço e o estoque atuais de cada produto do carrinho. */
export const refreshCart = (): AppThunk<Promise<void>> => async (dispatch, getState) => {
  const refreshOne = async (product: Product): Promise<Product> => {
    const { data, error } = await dispatch(
      api.endpoints.getProduct.initiate(product.id, { forceRefetch: true, subscribe: false }),
    );
    if (data) return data;

    // Produto que não existe mais conta como esgotado. Em outros erros, fica o que já se sabia.
    const notFound = error !== undefined && 'status' in error && error.status === 404;
    return notFound ? { ...product, stock: 0 } : product;
  };

  const products = selectCartItems(getState()).map((item) => item.product);
  dispatch(productsRefreshed(await Promise.all(products.map(refreshOne))));
};
