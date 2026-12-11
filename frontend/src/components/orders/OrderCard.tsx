import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { Order } from '@/types/api';
import { formatDateTime } from '@/utils/date';
import { formatCents } from '@/utils/money';

interface OrderCardProps {
  order: Order;
  defaultExpanded: boolean;
}

export function OrderCard({ order, defaultExpanded }: OrderCardProps) {
  const unitCount = order.items.reduce((count, item) => count + item.quantity, 0);

  return (
    <Accordion
      disableGutters
      variant="outlined"
      defaultExpanded={defaultExpanded}
      sx={{ borderRadius: 1, '&::before': { display: 'none' } }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: { xs: 2, sm: 2.5 } }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexGrow: 1,
            pr: 1.5,
          }}
        >
          <div>
            <Typography variant="h3" component="span" sx={{ display: 'block' }}>
              Pedido nº {order.id}
            </Typography>
            <Typography variant="body2" component="span" sx={{ color: 'text.secondary' }}>
              <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
              {' · '}
              {unitCount} {unitCount === 1 ? 'item' : 'itens'}
            </Typography>
          </div>
          <Typography component="span" sx={{ fontSize: '1.25rem', fontWeight: 800 }}>
            {formatCents(order.totalCents)}
          </Typography>
        </Box>
      </AccordionSummary>

      <AccordionDetails sx={{ p: 0 }}>
        <TableContainer>
          <Table size="small" aria-label={`Itens do pedido ${order.id}`}>
            <TableHead>
              <TableRow>
                <TableCell>Produto</TableCell>
                <TableCell align="right">Qtd.</TableCell>
                <TableCell align="right">Preço unitário</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.productId}>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell align="right">{formatCents(item.unitPriceCents)}</TableCell>
                  <TableCell align="right">{formatCents(item.subtotalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </AccordionDetails>
    </Accordion>
  );
}
