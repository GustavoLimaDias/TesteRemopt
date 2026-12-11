import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import type { ReactNode } from 'react';
import type { Product } from '@/types/api';
import { ProductCard } from './ProductCard';

function Grid({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
          lg: 'repeat(4, 1fr)',
        },
      }}
    >
      {children}
    </Box>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <Grid>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </Grid>
  );
}

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <Box role="status" aria-label="Carregando produtos">
      <Grid>
        {Array.from({ length: count }, (_, index) => (
          <Skeleton key={index} variant="rounded" height={190} />
        ))}
      </Grid>
    </Box>
  );
}
