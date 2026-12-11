import { app } from './app';
import { env } from './config/env';
import { runMigrations } from './database/migrate';

async function start(): Promise<void> {
  // O servidor só começa a escutar depois que as tabelas existem.
  await runMigrations();

  app.listen(env.port, () => {
    console.log(`API disponível em http://localhost:${env.port}/api`);
  });
}

start().catch((error: unknown) => {
  console.error('Falha ao iniciar a API:', error);
  process.exit(1);
});
