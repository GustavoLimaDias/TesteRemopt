import ShoppingCartIcon from '@mui/icons-material/ShoppingCartOutlined';
import Badge from '@mui/material/Badge';
import Button from '@mui/material/Button';
import { cartOpened, selectCartCount } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function CartButton() {
  const dispatch = useAppDispatch();
  const count = useAppSelector(selectCartCount);

  return (
    <Button
      variant="outlined"
      onClick={() => dispatch(cartOpened())}
      aria-label={`Abrir carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`}
      startIcon={
        <Badge badgeContent={count} color="primary" max={999}>
          <ShoppingCartIcon />
        </Badge>
      }
      sx={{ '& .MuiButton-startIcon': { mr: 2 } }}
    >
      Carrinho
    </Button>
  );
}
