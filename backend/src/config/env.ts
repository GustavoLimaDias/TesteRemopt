const DEFAULT_DATABASE_URL = 'postgres://mercado:mercado@localhost:5432/mercado';

export const env = {
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL,
};
