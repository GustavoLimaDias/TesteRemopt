import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { itemAdded, selectQuantityInCart } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Product } from '@/types/api';
import { QuantityField } from '../QuantityField';

export function AddToCart({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const quantityInCart = useAppSelector((state) => selectQuantityInCart(state, product.id));
  const [chosenQuantity, setChosenQuantity] = useState(1);

  // Só dá para adicionar o que ainda não está no carrinho.
  const available = Math.max(0, product.stock - quantityInCart);
  const canAdd = available > 0;
  const quantity = canAdd ? Math.min(chosenQuantity, available) : 1;

  function handleAdd() {
    dispatch(itemAdded({ product, quantity }));
    setChosenQuantity(1);
  }

  return (
    <div>
      <Stack direction="row" spacing={1}>
        <QuantityField
          productName={product.name}
          value={quantity}
          max={available}
          disabled={!canAdd}
          onChange={setChosenQuantity}
        />
        <Button
          variant="contained"
          disabled={!canAdd}
          onClick={handleAdd}
          aria-label={`Adicionar ${product.name} ao carrinho`}
          sx={{ flexGrow: 1 }}
        >
          Adicionar
        </Button>
      </Stack>
      <Typography
        variant="caption"
        role="status"
        sx={{ display: 'block', minHeight: '1.66em', mt: 0.5, color: 'text.secondary' }}
      >
        {describeCart(quantityInCart, canAdd)}
      </Typography>
    </div>
  );
}

function describeCart(quantityInCart: number, canAdd: boolean): string {
  if (quantityInCart === 0) return '';
  return canAdd
    ? `${quantityInCart} no carrinho`
    : `${quantityInCart} no carrinho, não há mais em estoque`;
}
