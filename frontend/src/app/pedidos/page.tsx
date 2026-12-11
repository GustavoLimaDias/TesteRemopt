import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { OrderHistory } from '@/components/orders/OrderHistory';

export const metadata: Metadata = { title: 'Histórico de compras' };

export default function OrdersPage() {
  return (
    <>
      <Typography variant="h1" sx={{ mb: 3 }}>
        Histórico de compras
      </Typography>
      <OrderHistory />
    </>
  );
}
