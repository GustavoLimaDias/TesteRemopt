const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 123456 -> "R$ 1.234,56". A divisão por 100 é só para exibir; as contas são feitas em centavos. */
export function formatCents(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

// Reais com ou sem pontos de milhar, e até duas casas depois da vírgula: 5 | 5,5 | 12,34 | 1.234,56
const REAIS_PATTERN = /^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/;

/**
 * "12,34" -> 1234. Devolve null quando o texto não é um valor válido.
 * Reais e centavos são lidos como inteiros separados: 4,35 * 100 em ponto flutuante não dá 435.
 */
export function parseReaisToCents(text: string): number | null {
  const match = REAIS_PATTERN.exec(text.trim());
  if (!match) return null;

  const [, reais = '', cents = ''] = match;
  return Number(reais.replaceAll('.', '')) * 100 + Number(cents.padEnd(2, '0'));
}

/** 1234 -> "12,34", no formato que a pessoa digita no formulário. */
export function centsToInput(cents: number): string {
  const reais = Math.floor(cents / 100);
  return `${reais},${String(cents % 100).padStart(2, '0')}`;
}
