import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

interface ProductSearchFieldProps {
  value: string;
  onChange: (text: string) => void;
}

export function ProductSearchField({ value, onChange }: ProductSearchFieldProps) {
  return (
    <TextField
      type="search"
      size="small"
      placeholder="Buscar por nome"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        htmlInput: { 'aria-label': 'Buscar produtos por nome', maxLength: 120 },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          sx: { bgcolor: 'background.paper', minHeight: 44 },
        },
      }}
      sx={{ width: { xs: '100%', sm: 320 } }}
    />
  );
}
