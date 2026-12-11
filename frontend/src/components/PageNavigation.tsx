import Pagination from '@mui/material/Pagination';
import type { Paginated } from '@/types/api';

interface PageNavigationProps {
  meta: Paginated<unknown>['meta'];
  onChange: (page: number) => void;
}

/** Só aparece quando há mais de uma página. */
export function PageNavigation({ meta, onChange }: PageNavigationProps) {
  if (meta.totalPages <= 1) return null;

  return (
    <Pagination
      count={meta.totalPages}
      page={meta.page}
      onChange={(_event, page) => onChange(page)}
      color="primary"
      sx={{ mt: 4, '& .MuiPagination-ul': { justifyContent: 'center' } }}
    />
  );
}
