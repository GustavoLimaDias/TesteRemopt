// O fuso fixo evita que a data mude conforme a configuração do container ou do computador.
const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Sao_Paulo',
});

/** "2026-03-05T23:07:00.000Z" -> "05/03/2026, 20:07" */
export function formatDateTime(isoDate: string): string {
  return dateTimeFormatter.format(new Date(isoDate));
}
