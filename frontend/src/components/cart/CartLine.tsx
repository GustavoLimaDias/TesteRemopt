import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getSubtotalCents, itemRemoved, quantityChanged, type CartItem } from '@/store/cartSlice';
import { useAppDispatch } from '@/store/hooks';
import { formatCents } from '@/utils/money';
import { QuantityField } from '../QuantityField';

export function CartLine({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();
  const { product, quantity } = item;

  return (
    <Stack component="li" spacing={1} sx={{ py: 2, borderBottom: 1, borderColor: 'divider' }}>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
        <div>
          <Typography variant="h3">{product.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {formatCents(product.priceCents)} cada
          </Typography>
        </div>
        <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
          {formatCents(getSubtotalCents(item))}
        </Typography>
      </Stack>

      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <QuantityField
          productName={product.name}
          value={quantity}
          max={product.stock}
          onChange={(newQuantity) =>
            dispatch(quantityChanged({ productId: product.id, quantity: newQuantity }))
          }
        />
        <Button
          color="inherit"
          onClick={() => dispatch(itemRemoved(product.id))}
          aria-label={`Remover ${product.name} do carrinho`}
          sx={{ color: 'text.secondary' }}
        >
          Remover
        </Button>
      </Stack>

      {quantity === product.stock && (
        <Typography variant="caption" role="status" sx={{ color: 'warning.main' }}>
          Você já tem todo o estoque disponível deste produto.
        </Typography>
      )}
    </Stack>
  );
}
