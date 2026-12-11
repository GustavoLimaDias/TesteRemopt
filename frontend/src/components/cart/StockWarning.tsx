import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { hasStockProblem, quantityChanged, type CartItem } from '@/store/cartSlice';
import { useAppDispatch } from '@/store/hooks';

/** Avisa quando o item chegou ao limite do estoque ou quando o estoque caiu abaixo da quantidade. */
export function StockWarning({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();
  const { product, quantity } = item;

  if (product.stock === 0) {
    return <Alert severity="error">Este produto esgotou. Remova para continuar.</Alert>;
  }

  if (hasStockProblem(item)) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() =>
              dispatch(quantityChanged({ productId: product.id, quantity: product.stock }))
            }
          >
            Ajustar para {product.stock}
          </Button>
        }
      >
        {product.stock === 1 ? 'Resta só 1' : `Restam só ${product.stock}`} no estoque.
      </Alert>
    );
  }

  if (quantity === product.stock) {
    return (
      <Typography variant="caption" role="status" sx={{ color: 'warning.main' }}>
        Você já tem todo o estoque disponível deste produto.
      </Typography>
    );
  }

  return null;
}
