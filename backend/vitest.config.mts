import { defineConfig } from 'vitest/config';

const LOCAL_TEST_DATABASE_URL = 'postgres://mercado:mercado@localhost:5433/mercado_test';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/helpers/setup.ts'],
    // Os arquivos compartilham o mesmo banco; em paralelo, um apagaria os dados do outro.
    fileParallelism: false,
    env: {
      // Os testes apagam dados, então nunca usam a DATABASE_URL da aplicação.
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? LOCAL_TEST_DATABASE_URL,
    },
  },
});
