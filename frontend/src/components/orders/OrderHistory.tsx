'use client';

import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Link from 'next/link';
import { useState } from 'react';
import { useGetOrdersQuery } from '@/store/api';
import { EmptyState } from '../EmptyState';
import { ErrorAlert } from '../ErrorAlert';
import { PageNavigation } from '../PageNavigation';
import { OrderCard } from './OrderCard';

const PAGE_SIZE = 10;

export function OrderHistory() {
  const [page, setPage] = useState(1);
  const { data, error, isLoading, refetch } = useGetOrdersQuery({ page, limit: PAGE_SIZE });

  if (isLoading) {
    return (
      <Stack spacing={1.5} role="status" aria-label="Carregando compras">
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} variant="rounded" height={76} />
        ))}
      </Stack>
    );
  }
  if (error) return <ErrorAlert error={error} onRetry={() => void refetch()} />;
  if (!data || data.data.length === 0) {
    return (
      <EmptyState
        title="Nenhuma compra ainda"
        description="Quando você finalizar uma compra, ela aparece aqui."
        action={
          <Button component={Link} href="/" variant="contained">
            Ver produtos
          </Button>
        }
      />
    );
  }

  return (
    <>
      <Stack spacing={1.5}>
        {data.data.map((order, index) => (
          <OrderCard key={order.id} order={order} defaultExpanded={index === 0} />
        ))}
      </Stack>
      <PageNavigation meta={data.meta} onChange={setPage} />
    </>
  );
}
