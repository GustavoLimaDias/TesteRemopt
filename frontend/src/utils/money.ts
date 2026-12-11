const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 123456 -> "R$ 1.234,56". A divisão por 100 é só para exibir; as contas são feitas em centavos. */
export function formatCents(cents: number): string {
  return currencyFormatter.format(cents / 100);
}
