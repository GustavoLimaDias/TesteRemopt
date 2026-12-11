import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { useState } from 'react';

interface QuantityFieldProps {
  /** Nome do produto, usado nos rótulos para leitores de tela. */
  productName: string;
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (quantity: number) => void;
}

/** Campo de quantidade com − e +, sempre entre 1 e `max`. */
export function QuantityField({
  productName,
  value,
  max,
  disabled = false,
  onChange,
}: QuantityFieldProps) {
  // Enquanto a pessoa apaga o número para digitar outro, o campo fica vazio sem mudar a quantidade.
  const [isBlank, setIsBlank] = useState(false);

  function handleTyping(text: string) {
    const typed = Number(text.replace(/\D/g, ''));
    setIsBlank(typed === 0);
    if (typed > 0) onChange(Math.min(typed, max));
  }

  return (
    <Box
      role="group"
      aria-label={`Quantidade de ${productName}`}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      <IconButton
        aria-label={`Diminuir quantidade de ${productName}`}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        sx={{ width: 42, height: 42 }}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <InputBase
        value={isBlank ? '' : value}
        disabled={disabled}
        onChange={(event) => handleTyping(event.target.value)}
        onBlur={() => setIsBlank(false)}
        slotProps={{
          input: {
            'aria-label': `Quantidade de ${productName}`,
            inputMode: 'numeric',
            style: { textAlign: 'center', width: '4ch', padding: 0, fontWeight: 650 },
          },
        }}
      />
      <IconButton
        aria-label={`Aumentar quantidade de ${productName}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        sx={{ width: 42, height: 42 }}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
