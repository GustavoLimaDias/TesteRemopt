'use client';

import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useCreateOrderMutation } from '@/store/api';
import { cartCleared, cartClosed, selectCartItems, selectIsCartOpen } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { refreshCart } from '@/store/refreshCart';
import { EmptyState } from '../EmptyState';
import { CartLine } from './CartLine';
import { CartSummary } from './CartSummary';
import { OrderConfirmation } from './OrderConfirmation';

export function CartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsCartOpen);
  const items = useAppSelector(selectCartItems);
  const [createOrder, { data: order, error, isLoading, reset }] = useCreateOrderMutation();
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

  const close = () => dispatch(cartClosed());

  async function handleCheckout() {
    const result = await createOrder(
      items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
    );

    if (result.error) {
      // O carrinho fica como está; só o estoque é atualizado, para mostrar o que ajustar.
      await dispatch(refreshCart());
      return;
    }

    dispatch(cartCleared());
    close();
    setIsConfirmationOpen(true);
  }

  return (
    <>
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
          <CartSummary
            error={error}
            isSubmitting={isLoading}
            onDismissError={reset}
            onCheckout={() => void handleCheckout()}
          />
        )}
      </Drawer>

      {order && (
        <OrderConfirmation
          order={order}
          open={isConfirmationOpen}
          onClose={() => setIsConfirmationOpen(false)}
        />
      )}
    </>
  );
}
