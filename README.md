# Mercado online

Pequeno mercado online: a pessoa vê os produtos, monta o carrinho e finaliza a compra. A compra fica registrada no banco e o estoque diminui.

| Camada   | Tecnologia                                                    |
| -------- | ------------------------------------------------------------- |
| Backend  | Node.js 22, TypeScript, Express 5, Zod                        |
| Banco    | PostgreSQL 16, acessado com Sequelize 6 (migrações com Umzug) |
| Frontend | Next.js 16, React 19, TypeScript, MUI 9, Redux Toolkit        |
| Testes   | Vitest, Supertest e React Testing Library                     |
| Ambiente | Docker e Docker Compose                                       |

## Como rodar

O único pré-requisito é o Docker. Na raiz do repositório:

```bash
docker compose up --build
```

| O quê | Endereço                                                                |
| ----- | ----------------------------------------------------------------------- |
| Tela  | <http://localhost:3000>                                                 |
| API   | <http://localhost:3001/api> (ex.: <http://localhost:3001/api/products>) |

As portas 3000 e 3001 precisam estar livres. As tabelas e os 19 produtos de exemplo são criados na primeira subida. Não é preciso criar `.env`: o `docker-compose.yml` já tem valores padrão, e o [.env.example](.env.example) mostra o que dá para trocar.

Para apagar os dados e voltar ao estado inicial:

```bash
docker compose down -v
```

## Como rodar os testes

Via Docker, sem instalar mais nada:

```bash
docker compose --profile test run --rm --build backend-test
docker compose --profile test run --rm --build frontend-test

# Ao terminar, desliga o banco de teste
docker compose --profile test rm -sf db-test
```

Os testes do backend usam um PostgreSQL real e separado (`db-test`), porque transação e lock só são testados de verdade no banco.

Fora do Docker, com Node 22 ou mais novo:

```bash
# Backend (precisa do banco de teste, que fica na porta 5433)
docker compose --profile test up -d --wait db-test
cd backend && npm ci && npm test

# Frontend
cd frontend && npm ci && npm test
```

Em cada projeto também há `npm run lint`, `npm run typecheck` e `npm run format:check`.

## Rotas da API

Valores em dinheiro são sempre **centavos inteiros**: `2890` é R$ 28,90.

| Método | Caminho             | Recebe                                            | Devolve                                                              |
| ------ | ------------------- | ------------------------------------------------- | -------------------------------------------------------------------- |
| GET    | `/api/health`       | nada                                              | `200` `{ "status": "ok" }` ou `503`                                  |
| GET    | `/api/products`     | query `search`, `page` (1), `limit` (12, até 100) | `200` `{ data: Produto[], meta }`                                    |
| GET    | `/api/products/:id` | nada                                              | `200` Produto ou `404`                                               |
| POST   | `/api/products`     | `{ name, priceCents, stock }`                     | `201` Produto, `400` ou `409`                                        |
| PUT    | `/api/products/:id` | `{ name?, priceCents?, stock? }`                  | `200` Produto, `400`, `404` ou `409`                                 |
| POST   | `/api/orders`       | `{ items: [{ productId, quantity }] }`            | `201` Compra, `400`, `404` ou `409`                                  |
| GET    | `/api/orders`       | query `page` (1), `limit` (12, até 100)           | `200` `{ data: Compra[], meta }`, da mais recente para a mais antiga |
| GET    | `/api/orders/:id`   | nada                                              | `200` Compra ou `404`                                                |

### Exemplo: listar produtos

`GET /api/products?search=arroz`

```json
{
  "data": [
    {
      "id": 1,
      "name": "Arroz branco 5kg",
      "priceCents": 2890,
      "stock": 25,
      "createdAt": "2026-01-10T13:00:00.000Z",
      "updatedAt": "2026-01-10T13:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 12, "total": 1, "totalPages": 1 }
}
```

### Exemplo: finalizar compra

`POST /api/orders`

```json
{
  "items": [
    { "productId": 18, "quantity": 1 },
    { "productId": 19, "quantity": 1 }
  ]
}
```

Resposta `201`:

```json
{
  "id": 1,
  "createdAt": "2026-01-10T13:05:00.000Z",
  "totalCents": 30,
  "items": [
    {
      "productId": 18,
      "productName": "Bala de hortelã (unidade)",
      "quantity": 1,
      "unitPriceCents": 10,
      "subtotalCents": 10
    },
    {
      "productId": 19,
      "productName": "Chiclete de menta (unidade)",
      "quantity": 1,
      "unitPriceCents": 20,
      "subtotalCents": 20
    }
  ]
}
```

### Erros

Todos têm o mesmo formato. Exemplo de falta de estoque, `409`:

```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Estoque insuficiente para 'Café torrado e moído 500g': disponível 2, solicitado 3",
    "details": [
      { "productId": 5, "name": "Café torrado e moído 500g", "available": 2, "requested": 3 }
    ]
  }
}
```

| Status | `code`                                 | Quando                                                               |
| ------ | -------------------------------------- | -------------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`                     | Carrinho vazio, quantidade zero, negativa ou decimal, campo faltando |
| 400    | `INVALID_JSON`                         | O corpo não é um JSON válido                                         |
| 400    | `ORDER_TOTAL_TOO_LARGE`                | O total não cabe na coluna do banco (cerca de R$ 21 milhões)         |
| 404    | `PRODUCT_NOT_FOUND`, `ORDER_NOT_FOUND` | Produto ou compra inexistente                                        |
| 404    | `ROUTE_NOT_FOUND`                      | Rota inexistente                                                     |
| 409    | `INSUFFICIENT_STOCK`                   | Falta estoque para algum item                                        |
| 409    | `PRODUCT_NAME_TAKEN`                   | Já existe produto com o mesmo nome                                   |
| 500    | `INTERNAL_ERROR`                       | Erro inesperado (o detalhe fica só no log)                           |
| 503    | `DATABASE_UNAVAILABLE`                 | Health check sem acesso ao banco                                     |

## Estrutura de pastas

```
backend/
  src/
    config/        variáveis de ambiente
    database/      conexão, migrações e produtos de exemplo
    models/        tabelas no Sequelize e associações
    routes/        caminho -> controller
    controllers/   lê a requisição, valida e responde
    services/      regras de negócio (a compra está em order.service.ts)
    validators/    formatos aceitos, com Zod
    serializers/   formato das compras na resposta
    middlewares/   404 e tratamento central de erros
    errors/        erros da aplicação, cada um com seu status HTTP
    app.ts         monta o Express, sem abrir porta (usado nos testes)
    server.ts      migra, popula e abre a porta
  tests/
frontend/
  src/
    app/           páginas: /, /pedidos e /admin
    components/    products, cart, orders e admin
    store/         Redux: carrinho e acesso à API (RTK Query)
    theme/         tema do MUI
    types/         formatos da API
    utils/         dinheiro, data e mensagens de erro
docker-compose.yml
```

## O caminho de uma compra, da tela até o banco

1. A pessoa clica em **Finalizar compra**. O botão fica travado durante o envio, para um clique duplo não gerar duas compras ([CartDrawer.tsx](frontend/src/components/cart/CartDrawer.tsx)).
2. O RTK Query envia `POST /api/orders` só com `productId` e `quantity` ([api.ts](frontend/src/store/api.ts)).
3. O servidor do Next recebe em `localhost:3000/api` e repassa para `http://backend:3001` ([next.config.ts](frontend/next.config.ts)).
4. O controller valida o corpo com Zod. Se algo estiver errado, responde `400` sem tocar no banco ([order.controller.ts](backend/src/controllers/order.controller.ts)).
5. O service junta itens repetidos e abre uma **transação** ([order.service.ts](backend/src/services/order.service.ts)). Dentro dela:
   1. busca os produtos com `SELECT ... FOR UPDATE`, em ordem de id;
   2. confere se todos existem (senão, `404`);
   3. confere o estoque de todos (senão, `409` com a lista do que faltou);
   4. calcula o total em centavos, com o preço do banco;
   5. grava a compra e os itens, com o preço daquele momento;
   6. diminui o estoque de cada produto.
6. Tudo certo: `COMMIT` e resposta `201`. Qualquer erro: `ROLLBACK`, e nada muda.
7. A tela esvazia o carrinho, mostra o número do pedido e o total devolvido pela API e recarrega o estoque. Se veio `409`, o carrinho fica como estava, a mensagem diz qual produto faltou e cada item com problema oferece o ajuste.

## Decisões tomadas e por quê

**Dinheiro em centavos inteiros.** Em ponto flutuante, `0.1 + 0.2` dá `0.30000000000000004`. Com inteiros, `10 + 20` é sempre `30`. A conversão para "R$ 0,30" acontece só na hora de exibir. Há dois produtos de R$ 0,10 e R$ 0,20 no banco para conferir na tela.

**Transação com `SELECT ... FOR UPDATE`.** A transação garante o "tudo ou nada". O `FOR UPDATE` trava as linhas dos produtos: se duas compras do mesmo produto chegam juntas, a segunda espera a primeira terminar e lê o estoque já atualizado. Sem o lock, as duas leriam "1 disponível" e as duas tentariam vender.

**Produtos travados em ordem de id.** Se uma compra travasse arroz e depois café, e outra café e depois arroz, uma esperaria a outra para sempre (deadlock). Com a mesma ordem para todas, isso não acontece.

**`CHECK (stock >= 0)` no banco.** É a segunda garantia: mesmo com um bug no código, o Postgres recusa estoque negativo.

**`409` para falta de estoque.** O pedido é válido (não é `400`), mas entra em conflito com o estado atual do estoque.

**Campos extras são descartados, não recusados.** Se o cliente enviar `priceCents` ou `totalCents` na compra, o Zod remove esses campos antes de chegarem à regra de negócio. O preço vem sempre do banco.

**Itens repetidos são somados antes da conferência.** Dois itens de 2 unidades do mesmo produto valem como um de 4. Conferidos em separado, os dois passariam num estoque de 3.

**Proxy do Next em vez de CORS.** O navegador chama `/api` na própria porta 3000 e o Next repassa ao backend pela rede do Docker. Assim não é preciso liberar CORS nem gravar o endereço da API no JavaScript da página. O destino é definido no build, pelo argumento `API_URL`.

**Migrações na subida, antes de abrir a porta.** O Umzug registra o que já rodou e executa só o que falta. Com o health check, o frontend só sobe quando a API está pronta.

**Produtos de exemplo só com a tabela vazia.** Reiniciar o container não duplica produtos nem repõe estoque vendido.

**Carrinho no Redux e no `localStorage`.** Ele sobrevive ao recarregamento. A leitura acontece depois da primeira renderização, porque o servidor não tem `localStorage` e o HTML dos dois lados precisa ser igual.

**O carrinho nunca muda a quantidade sozinho.** Se o estoque cair abaixo do que está no carrinho, a tela avisa, oferece o ajuste e bloqueia a compra até a pessoa decidir. Ajustar em silêncio faria alguém comprar menos sem perceber.

**A administração envia só os campos alterados.** Se o formulário reenviasse o estoque sem ele ter sido editado, apagaria o efeito de uma venda feita enquanto a tela estava aberta.

**O histórico guarda o preço pago, mas mostra o nome atual do produto.** Se um produto for renomeado, as compras antigas exibem o nome novo.

## O que ficou faltando e o que eu faria com mais tempo

- **Login na administração.** Hoje qualquer pessoa pode abrir `/admin`. Também não há usuários: o histórico mostra as compras de todos.
- **Chave de idempotência na compra.** Se a resposta se perder na rede e a pessoa tentar de novo, a compra pode ser feita duas vezes.
- **Testes de ponta a ponta** com Playwright, e CI no GitHub Actions rodando lint e testes a cada push.
- **Busca sem diferenciar acentos** ("acucar" encontrar "Açúcar"), com a extensão `unaccent` do Postgres.
- **Logs estruturados** e métricas.

`npm audit` no backend aponta um alerta moderado no `uuid`, trazido pelo Sequelize 6. Ele afeta só as funções v3, v5 e v6 quando recebem um buffer, e o Sequelize usa apenas a v1 e a v4, sem buffer. A correção sugerida pelo npm é voltar ao Sequelize 3, então o alerta foi mantido.

## Uso de IA

Usei IA como ferramenta no desenvolvimento do código, dos testes, da configuração do Docker e da documentação. Parti de uma especificação minha, com a arquitetura e as regras principais: dinheiro em centavos, compra em transação com lock de estoque, formato dos erros e casos de teste obrigatórios.

O resultado foi conferido com testes automatizados em um PostgreSQL real, subindo o projeto do zero com Docker e testando o fluxo de compra na tela, inclusive com falta de estoque e compras simultâneas.
