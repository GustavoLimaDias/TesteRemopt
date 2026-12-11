import { describe, expect, it } from 'vitest';
import type { Product } from '@/types/api';
import { getChangedFields, validateProductForm } from './productForm';

const validForm = { name: ' Café 500g ', price: '18,99', stock: '10' };

describe('validateProductForm', () => {
  it('converte o formulário nos dados que a API espera', () => {
    expect(validateProductForm(validForm)).toEqual({
      input: { name: 'Café 500g', priceCents: 1899, stock: 10 },
      errors: {},
    });
  });

  it.each([
    ['name', { name: '  ' }],
    ['price', { price: '0' }],
    ['price', { price: '18.99' }],
    ['stock', { stock: '-1' }],
    ['stock', { stock: '1,5' }],
    ['stock', { stock: '' }],
  ])('acusa erro no campo %s: %o', (field, values) => {
    const { input, errors } = validateProductForm({ ...validForm, ...values });

    expect(input).toBeNull();
    expect(Object.keys(errors)).toEqual([field]);
  });
});

describe('getChangedFields', () => {
  const product: Product = { id: 1, name: 'Café 500g', priceCents: 1899, stock: 10 };

  it('devolve só o que mudou, para não sobrescrever o estoque de uma venda recente', () => {
    const input = { name: 'Café 500g', priceCents: 1999, stock: 10 };

    expect(getChangedFields(product, input)).toEqual({ priceCents: 1999 });
  });
});
