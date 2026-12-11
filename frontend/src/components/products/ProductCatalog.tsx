'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { EmptyState } from '../EmptyState';
import { ErrorAlert } from '../ErrorAlert';
import { PageHeader } from '../PageHeader';
import { PageNavigation } from '../PageNavigation';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';
import { ProductSearchField } from './ProductSearchField';
import { useProductSearch } from './useProductSearch';

const PAGE_SIZE = 12;

export function ProductCatalog() {
  const { searchText, setSearchText, search, setPage, query } = useProductSearch(PAGE_SIZE);

  return (
    <>
      <PageHeader title="Produtos">
        <ProductSearchField value={searchText} onChange={setSearchText} />
      </PageHeader>
      {renderResults()}
    </>
  );

  function renderResults() {
    const { data, error, isLoading, isFetching, refetch } = query;

    if (isLoading) return <ProductGridSkeleton count={PAGE_SIZE} />;
    if (error) return <ErrorAlert error={error} onRetry={() => void refetch()} />;
    if (!data || data.data.length === 0) {
      return search ? (
        <EmptyState
          title={`Nada encontrado para “${search}”`}
          description="Confira a grafia ou tente uma palavra mais curta."
          action={
            <Button variant="outlined" onClick={() => setSearchText('')}>
              Limpar busca
            </Button>
          }
        />
      ) : (
        <EmptyState
          title="Nenhum produto por aqui"
          description="Cadastre o primeiro produto para começar a vender."
        />
      );
    }

    return (
      // Ao trocar de página, a lista anterior fica esmaecida até a nova chegar.
      <Box
        aria-busy={isFetching}
        sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 150ms' }}
      >
        <ProductGrid products={data.data} />
        <PageNavigation meta={data.meta} onChange={setPage} />
      </Box>
    );
  }
}
