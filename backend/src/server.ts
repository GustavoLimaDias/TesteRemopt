import { app } from './app';
import { env } from './config/env';
import { runMigrations } from './database/migrate';
import { seedProducts } from './database/seeders/products.seeder';

async function start(): Promise<void> {
  // O servidor só começa a escutar depois que as tabelas e os produtos de exemplo existem.
  await runMigrations();
  await seedProducts();

  app.listen(env.port, () => {
    console.log(`API disponível em http://localhost:${env.port}/api`);
  });
}

start().catch((error: unknown) => {
  console.error('Falha ao iniciar a API:', error);
  process.exit(1);
});
