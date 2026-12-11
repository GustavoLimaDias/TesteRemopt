'use client';

import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  cartClosed,
  selectCartItems,
  selectCartTotalCents,
  selectIsCartOpen,
} from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { formatCents } from '@/utils/money';
import { EmptyState } from '../EmptyState';
import { CartLine } from './CartLine';

export function CartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsCartOpen);
  const items = useAppSelector(selectCartItems);
  const totalCents = useAppSelector(selectCartTotalCents);

  const close = () => dispatch(cartClosed());

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={close}
      slotProps={{
        paper: {
          'aria-labelledby': 'cart-title',
          sx: { width: { xs: '100%', sm: 440 }, display: 'flex' },
        },
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2.5, py: 1.5 }}
      >
        <Typography id="cart-title" variant="h2">
          Carrinho
        </Typography>
        <IconButton aria-label="Fechar carrinho" onClick={close} edge="end">
          <CloseIcon />
        </IconButton>
      </Stack>

      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2.5 }}>
        {items.length === 0 ? (
          <EmptyState
            title="Seu carrinho está vazio"
            description="Adicione produtos para ver o total aqui."
            action={
              <Button variant="outlined" onClick={close}>
                Continuar comprando
              </Button>
            }
          />
        ) : (
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {items.map((item) => (
              <CartLine key={item.product.id} item={item} />
            ))}
          </Box>
        )}
      </Box>

      {items.length > 0 && (
        <Stack spacing={2} sx={{ p: 2.5, borderTop: 1, borderColor: 'divider' }}>
          <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Typography>Total</Typography>
            <Typography data-testid="cart-total" sx={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {formatCents(totalCents)}
            </Typography>
          </Stack>
        </Stack>
      )}
    </Drawer>
  );
}
