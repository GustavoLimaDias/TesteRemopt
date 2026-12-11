'use client';

import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import type { Product } from '@/types/api';
import { EmptyState } from '../EmptyState';
import { ErrorAlert } from '../ErrorAlert';
import { PageHeader } from '../PageHeader';
import { PageNavigation } from '../PageNavigation';
import { ProductSearchField } from '../products/ProductSearchField';
import { useProductSearch } from '../products/useProductSearch';
import { ProductFormDialog } from './ProductFormDialog';
import { ProductTable } from './ProductTable';

const PAGE_SIZE = 10;

/** null: formulário fechado. 'new': cadastro. Produto: edição. */
type FormTarget = Product | 'new' | null;

export function ProductAdmin() {
  const { searchText, setSearchText, search, setPage, query } = useProductSearch(PAGE_SIZE);
  const [formTarget, setFormTarget] = useState<FormTarget>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  function handleSaved(message: string) {
    setFormTarget(null);
    setSavedMessage(message);
  }

  return (
    <>
      <PageHeader title="Administração">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <ProductSearchField value={searchText} onChange={setSearchText} />
          <Button variant="contained" onClick={() => setFormTarget('new')}>
            Novo produto
          </Button>
        </Stack>
      </PageHeader>

      {renderProducts()}

      {formTarget && (
        <ProductFormDialog
          product={formTarget === 'new' ? undefined : formTarget}
          onClose={() => setFormTarget(null)}
          onSaved={handleSaved}
        />
      )}
      <Snackbar
        open={savedMessage !== null}
        message={savedMessage}
        autoHideDuration={4000}
        onClose={() => setSavedMessage(null)}
      />
    </>
  );

  function renderProducts() {
    const { data, error, isLoading, refetch } = query;

    if (isLoading) return <Skeleton variant="rounded" height={480} />;
    if (error) return <ErrorAlert error={error} onRetry={() => void refetch()} />;
    if (!data || data.data.length === 0) {
      return (
        <EmptyState
          title={search ? `Nada encontrado para “${search}”` : 'Nenhum produto cadastrado'}
          description={
            search ? 'Confira a grafia ou cadastre o produto.' : 'Cadastre o primeiro produto.'
          }
        />
      );
    }

    return (
      <>
        <ProductTable products={data.data} onEdit={setFormTarget} />
        <PageNavigation meta={data.meta} onChange={setPage} />
      </>
    );
  }
}
