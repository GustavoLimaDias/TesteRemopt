'use client';

import { useGetProductsQuery } from '@/store/api';
import { EmptyState } from '../EmptyState';
import { ErrorAlert } from '../ErrorAlert';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';

const PAGE_SIZE = 12;

export function ProductCatalog() {
  const { data, error, isLoading, refetch } = useGetProductsQuery({ limit: PAGE_SIZE });

  if (isLoading) return <ProductGridSkeleton count={PAGE_SIZE} />;
  if (error) return <ErrorAlert error={error} onRetry={() => void refetch()} />;
  if (!data || data.data.length === 0) {
    return (
      <EmptyState
        title="Nenhum produto por aqui"
        description="Cadastre o primeiro produto para começar a vender."
      />
    );
  }

  return <ProductGrid products={data.data} />;
}
