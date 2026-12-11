import Box from '@mui/material/Box';
import { PRICE_TAG_YELLOW } from '@/theme';
import { formatCents } from '@/utils/money';

interface PriceTagProps {
  cents: number;
  muted?: boolean;
}

/** Preço no estilo das etiquetas de gôndola. */
export function PriceTag({ cents, muted = false }: PriceTagProps) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        px: 1.25,
        py: 0.5,
        borderRadius: 0.5,
        bgcolor: muted ? 'action.hover' : PRICE_TAG_YELLOW,
        color: muted ? 'text.secondary' : 'text.primary',
        fontSize: '1.5rem',
        fontWeight: 800,
        lineHeight: 1.2,
        letterSpacing: '-0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {formatCents(cents)}
    </Box>
  );
}
