# Guia de execucao dos testes

## Pre-requisitos

- Node.js 20 ou superior.
- Aplicacoes frontend e backend executando.
- Banco SQLite criado e populado.

## Inicializacao

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Enderecos:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api/docs`
- Health: `http://localhost:3000/api/health`

## Cypress E2E e API

Modo headless:

```bash
npm run test:e2e
```

Somente API:

```bash
npm run test:api
```

Interface Cypress:

```bash
npm run test:e2e:open
```

Validacao TypeScript dos testes:

```bash
npm run test:cypress:types
```

Durante o aprendizado, recomenda-se primeiro abrir o arquivo de especificacao, digitar o teste em partes e executar somente o spec correspondente no modo interativo.

## Postman

1. Importe `postman/QA Testing Platform.postman_collection.json`.
2. Importe `postman/QA Testing Platform.postman_environment.json`.
3. Selecione o environment `QA Testing Platform - Local`.
4. Execute a pasta `Authentication`.
5. Confirme que a variavel `token` foi preenchida.
6. Execute as demais pastas pelo Collection Runner.

## Newman

```bash
npm run test:postman
```

## Prisma Studio

```bash
npm run db:studio
```

Use o Studio para conferir usuarios, clientes, produtos, pedidos e movimentacoes.

## SQLite no VS Code

O arquivo persistente fica em:

```text
backend/prisma/dev.db
```

Abra o arquivo com uma extensao SQLite instalada no VS Code para consultar tabelas e relacionamentos diretamente.
