import CheckCircleIcon from '@mui/icons-material/CheckCircleOutlined';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import type { Order } from '@/types/api';
import { formatCents } from '@/utils/money';

interface OrderConfirmationProps {
  order: Order;
  open: boolean;
  onClose: () => void;
}

export function OrderConfirmation({ order, open, onClose }: OrderConfirmationProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="order-confirmation-title"
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle
        id="order-confirmation-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <CheckCircleIcon color="primary" />
        Compra finalizada
      </DialogTitle>
      <DialogContent>
        <Typography>
          Pedido nº {order.id}, no total de <strong>{formatCents(order.totalCents)}</strong>.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button component={Link} href="/pedidos" onClick={onClose}>
          Ver compras
        </Button>
        <Button variant="contained" onClick={onClose} autoFocus>
          Continuar comprando
        </Button>
      </DialogActions>
    </Dialog>
  );
}
