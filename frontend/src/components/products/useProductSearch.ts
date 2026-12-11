import { useEffect, useState } from 'react';
import { useGetProductsQuery } from '@/store/api';

const DEBOUNCE_MS = 300;

/** Estado da busca e da página atual, com a lista de produtos correspondente. */
export function useProductSearch(pageSize: number) {
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Espera a pessoa parar de digitar, para não fazer uma requisição por tecla.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      // Os resultados mudaram, então a página atual pode nem existir mais.
      setPage(1);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchText]);

  const query = useGetProductsQuery({ search, page, limit: pageSize });

  return { searchText, setSearchText, search, setPage, query };
}
