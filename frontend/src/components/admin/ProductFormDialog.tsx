import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState, type FormEvent } from 'react';
import { useCreateProductMutation, useUpdateProductMutation } from '@/store/api';
import type { Product, ProductInput } from '@/types/api';
import { getErrorMessage } from '@/utils/api-error';
import {
  getChangedFields,
  toFormValues,
  validateProductForm,
  type ProductFormValues,
} from './productForm';

interface ProductFormDialogProps {
  /** Sem produto, o formulário cadastra um novo. */
  product?: Product;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function ProductFormDialog({ product, onClose, onSaved }: ProductFormDialogProps) {
  const [values, setValues] = useState(() => toFormValues(product));
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [createProduct, creation] = useCreateProductMutation();
  const [updateProduct, update] = useUpdateProductMutation();

  const { input, errors } = validateProductForm(values);
  // Os erros só aparecem depois da primeira tentativa de salvar.
  const visibleErrors = wasSubmitted ? errors : {};
  const apiError = creation.error ?? update.error;
  const isSaving = creation.isLoading || update.isLoading;

  const setField = (field: keyof ProductFormValues) => (text: string) =>
    setValues((current) => ({ ...current, [field]: text }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setWasSubmitted(true);
    if (input) await save(input);
  }

  async function save(validInput: ProductInput) {
    if (!product) {
      const { error } = await createProduct(validInput);
      if (!error) onSaved('Produto cadastrado');
      return;
    }

    const changes = getChangedFields(product, validInput);
    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }
    const { error } = await updateProduct({ id: product.id, changes });
    if (!error) onSaved('Produto atualizado');
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="product-form-title">
      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <DialogTitle id="product-form-title">
          {product ? 'Editar produto' : 'Novo produto'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {apiError && <Alert severity="error">{getErrorMessage(apiError)}</Alert>}
            <TextField
              label="Nome"
              value={values.name}
              onChange={(event) => setField('name')(event.target.value)}
              error={Boolean(visibleErrors.name)}
              helperText={visibleErrors.name}
              slotProps={{ htmlInput: { maxLength: 120 } }}
              autoFocus
              required
            />
            <TextField
              label="Preço"
              value={values.price}
              onChange={(event) => setField('price')(event.target.value)}
              error={Boolean(visibleErrors.price)}
              helperText={visibleErrors.price}
              slotProps={{
                htmlInput: { inputMode: 'decimal' },
                input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> },
              }}
              required
            />
            <TextField
              label="Estoque"
              value={values.stock}
              onChange={(event) => setField('stock')(event.target.value)}
              error={Boolean(visibleErrors.stock)}
              helperText={visibleErrors.stock}
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={isSaving}>
            Salvar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
