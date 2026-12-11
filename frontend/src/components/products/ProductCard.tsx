import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Product } from '@/types/api';
import { PriceTag } from '../PriceTag';
import { AddToCart } from './AddToCart';
import { StockLabel } from './StockLabel';

export function ProductCard({ product }: { product: Product }) {
  const isSoldOut = product.stock === 0;

  return (
    <Paper
      component="article"
      aria-label={product.name}
      variant="outlined"
      sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Typography
        variant="h3"
        component="h2"
        sx={{ color: isSoldOut ? 'text.secondary' : 'text.primary', flexGrow: 1 }}
      >
        {product.name}
      </Typography>
      <Stack
        direction="row"
        sx={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
      >
        <PriceTag cents={product.priceCents} muted={isSoldOut} />
        <StockLabel stock={product.stock} />
      </Stack>
      <AddToCart product={product} />
    </Paper>
  );
}
