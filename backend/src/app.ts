import express from 'express';
import { errorHandler } from './middlewares/error-handler';
import { notFound } from './middlewares/not-found';
import { routes } from './routes';

// O app não chama `listen`, assim os testes conseguem usá-lo sem abrir uma porta.
export const app = express();

app.disable('x-powered-by');
app.use(express.json());

app.use('/api', routes);

// A ordem importa: 404 para o que nenhuma rota atendeu e, por último, o tratamento de erros.
app.use(notFound);
app.use(errorHandler);
