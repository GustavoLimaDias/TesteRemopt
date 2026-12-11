import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

const LOW_STOCK_LIMIT = 5;

export function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) return <Chip label="Esgotado" size="small" color="error" variant="outlined" />;

  const isLow = stock <= LOW_STOCK_LIMIT;
  return (
    <Typography
      component="span"
      variant="body2"
      sx={{ color: isLow ? 'warning.main' : 'text.secondary', fontWeight: isLow ? 650 : 400 }}
    >
      {stock} {stock === 1 ? 'disponível' : 'disponíveis'}
    </Typography>
  );
}
