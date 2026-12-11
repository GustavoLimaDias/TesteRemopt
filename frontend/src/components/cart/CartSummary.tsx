import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { selectCartTotalCents, selectHasStockProblem } from '@/store/cartSlice';
import { useAppSelector } from '@/store/hooks';
import { getErrorMessage } from '@/utils/api-error';
import { formatCents } from '@/utils/money';

interface CartSummaryProps {
  error: unknown;
  isSubmitting: boolean;
  onDismissError: () => void;
  onCheckout: () => void;
}

export function CartSummary({ error, isSubmitting, onDismissError, onCheckout }: CartSummaryProps) {
  const totalCents = useAppSelector(selectCartTotalCents);
  const hasStockProblem = useAppSelector(selectHasStockProblem);

  return (
    <Stack spacing={2} sx={{ p: 2.5, borderTop: 1, borderColor: 'divider' }}>
      {error !== undefined && (
        <Alert severity="error" onClose={onDismissError}>
          {getErrorMessage(error)}
        </Alert>
      )}

      <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Typography>Total</Typography>
        <Typography data-testid="cart-total" sx={{ fontSize: '1.5rem', fontWeight: 800 }}>
          {formatCents(totalCents)}
        </Typography>
      </Stack>

      <Button
        variant="contained"
        size="large"
        fullWidth
        // O loading também desabilita o botão, então um clique duplo não gera duas compras.
        loading={isSubmitting}
        disabled={hasStockProblem}
        onClick={onCheckout}
      >
        Finalizar compra
      </Button>

      {hasStockProblem && (
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
          Ajuste os itens com aviso para finalizar.
        </Typography>
      )}
    </Stack>
  );
}
