# QA Testing Platform

Laboratório de estudos práticos de Quality Assurance, com aplicação web, API REST e banco SQLite. O projeto permite praticar testes manuais, testes de API com Postman e automação com Cypress e TypeScript.

## Tecnologias

- **Frontend:** React, TypeScript, Vite, React Router e Axios.
- **Backend:** Node.js, Express, TypeScript, JWT, bcrypt e Zod.
- **Banco de dados:** SQLite e Prisma ORM.
- **Testes:** Cypress, Postman e Newman.

## Estrutura

- `frontend/`: interface web.
- `backend/`: API, schema Prisma, migrations e seed.
- `cypress/`: testes automatizados e recursos de apoio.
- `postman/`: coleção exportada e exemplo de ambiente.
- `docs/`: documentação e casos de teste.

## Pré-requisitos

- Node.js 24 ou Node.js 22.12 ou superior da série 22.
- npm, incluído na instalação do Node.js.

## Instalação e configuração

Na raiz do projeto:

```powershell
npm install
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Edite `backend\.env` e substitua o exemplo de `JWT_SECRET` por um segredo local. Não publique arquivos `.env` nem use o segredo de exemplo em produção.

Para inicializar um **banco novo e descartável**:

```powershell
npm run db:migrate
npm run db:seed
```

> **Atenção:** o seed apaga e recria usuários, clientes, produtos, pedidos e movimentações. Não o execute novamente se quiser preservar seus dados. O comando de migration em desenvolvimento também pode acionar o seed quando o Prisma inicializa um banco.

O banco local fica em `backend/prisma/dev.db` e pode ser aberto por uma ferramenta SQLite. Para usar o Prisma Studio:

```powershell
npm run db:studio
```

## Executar a aplicação

```powershell
npm run dev
```

Mantenha o terminal aberto enquanto utiliza a aplicação.

- Login: http://localhost:5173/login
- API: http://localhost:3000/api
- Health check: http://localhost:3000/api/health
- Swagger: http://localhost:3000/api/docs

## Contas de demonstração

Essas credenciais são **fictícias** e destinam-se somente ao laboratório local. Elas são criadas pelo seed e podem ser alteradas posteriormente no banco.

| Perfil | E-mail | Senha | Situação |
|---|---|---|---|
| Administrador | `admin@qa.local` | `Admin@123` | Ativo |
| Usuário comum | `user@qa.local` | `User@123` | Ativo |
| Usuário comum | `usuario3@qa.local` | `User@123` | Inativo; não deve conseguir entrar |

## API e autenticação

O login é realizado com `POST /api/auth/login`:

```json
{
  "email": "admin@qa.local",
  "password": "Admin@123"
}
```

Em caso de sucesso, a resposta contém um token JWT. Nas rotas protegidas, envie-o no cabeçalho `Authorization: Bearer <token>`. O prazo padrão de expiração é de oito horas.

Há rotas para autenticação, usuários, clientes, categorias, produtos, pedidos, movimentações de estoque e um resumo de relatórios. Consulte a [documentação da API](docs/api.md) para os endpoints disponíveis.

## Testes com Cypress

Com frontend e backend em execução, abra outro terminal:

```powershell
npm run test:e2e:open
```

Selecione **E2E Testing**, escolha o navegador e clique no arquivo que deseja executar. O Cypress executa o spec selecionado automaticamente.

Os testes de estudo estão em `cypress/e2e/`. O arquivo `cypress.config.ts` define `http://localhost:5173` como URL base. Para executar os specs em modo headless ou verificar sua tipagem:

```powershell
npm run test:e2e
npm run test:cypress:types
```

Antes de executar a suíte, confira se algum teste utiliza `it.only` ou `describe.only`, pois isso limita o que será executado. O script `npm run test:api` procura especificamente specs em `cypress/e2e/api/`; essa pasta não está presente no momento.

## Postman

- [Coleção exportada](postman/New%20Collection.postman_collection.json).
- [Exemplo de ambiente local](postman/QA%20Testing%20Platform.postman_environment.json).

Importe os arquivos no Postman e confira as variáveis utilizadas pela coleção antes de executar as requisições. Consulte o [guia de testes](docs/test-execution-guide.md) para orientações gerais.

**Segurança:** a coleção e o ambiente contêm credenciais fictícias de demonstração. Nunca inclua tokens, senhas reais ou segredos JWT em arquivos publicados. Use variáveis no Postman e revise o JSON exportado antes de adicioná-lo ao Git.

O script `npm run test:postman` ainda aponta para o nome da coleção anterior, que não está mais no projeto; portanto, precisa ser atualizado antes de ser usado com a coleção atual.

## Documentação

- [API](docs/api.md)
- [Modelo de dados](docs/data-model.md)
- [Regras de negócio](docs/business-rules.md)
- [Casos de teste sugeridos](docs/test-cases-suggested.md)
- [Casos de teste manuais de login](docs/login-test-cases.md)
- [Guia de execução dos testes](docs/test-execution-guide.md)

Alguns módulos ainda têm limitações de interface e de cobertura. Os casos de teste e a documentação servem de apoio ao estudo e não garantem que todas as funcionalidades estejam completas.

## Publicação no GitHub

O projeto está sendo preparado para publicação no perfil [thiagomoretti](https://github.com/thiagomoretti). Crie um repositório vazio no GitHub e, na raiz do projeto, revise os arquivos antes de publicar:

```powershell
git add .
git status
git diff --cached
git commit -m "Projeto QA Testing Platform"
git remote add origin https://github.com/thiagomoretti/NOME-DO-REPOSITORIO.git
git push -u origin main
```

Substitua `NOME-DO-REPOSITORIO` pelo nome escolhido no GitHub. Não envie arquivos `.env`, banco local, tokens nem credenciais reais. Revise também os valores exportados pelo Postman; marcar uma variável como secreta na interface não garante que o JSON exportado esteja vazio.
