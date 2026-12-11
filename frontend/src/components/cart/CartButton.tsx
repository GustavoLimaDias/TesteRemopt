import ShoppingCartIcon from '@mui/icons-material/ShoppingCartOutlined';
import Badge from '@mui/material/Badge';
import Button from '@mui/material/Button';
import { cartOpened, selectCartCount } from '@/store/cartSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { refreshCart } from '@/store/refreshCart';

export function CartButton() {
  const dispatch = useAppDispatch();
  const count = useAppSelector(selectCartCount);

  function handleClick() {
    dispatch(cartOpened());
    void dispatch(refreshCart());
  }

  return (
    <Button
      variant="outlined"
      onClick={handleClick}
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
