import express from 'express';

// O app não chama `listen`, assim os testes conseguem usá-lo sem abrir uma porta.
export const app = express();

app.disable('x-powered-by');
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
