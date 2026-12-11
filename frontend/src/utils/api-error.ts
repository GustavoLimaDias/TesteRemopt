import type { ApiErrorBody } from '@/types/api';

const FALLBACK_MESSAGE =
  'Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.';

/** Mensagem da API quando ela respondeu no formato combinado; senão, uma genérica (ex.: sem rede). */
export function getErrorMessage(error: unknown): string {
  return hasApiErrorBody(error) ? error.data.error.message : FALLBACK_MESSAGE;
}

function hasApiErrorBody(error: unknown): error is { data: ApiErrorBody } {
  const body = (error as { data?: Partial<ApiErrorBody> } | null | undefined)?.data;
  return typeof body?.error?.message === 'string';
}
