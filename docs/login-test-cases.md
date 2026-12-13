# Casos de Teste — Módulo de Login

## Informações gerais

- Projeto: QA Testing Platform
- Módulo: Autenticação
- Tipo: Teste funcional manual
- Ambiente: Local — http://localhost:5173/login
- Data de execução: 13/12/2026

## CT001 — Login com credenciais válidas

**Pré-condição:** Usuário ativo cadastrado.

**Dados:**

- E-mail: admin@qa.local
- Senha: Admin@123

**Passos:**

1. Acessar a tela de login.
2. Informar o e-mail.
3. Informar a senha.
4. Clicar em Entrar.

**Resultado esperado:** Autenticação realizada com sucesso e acesso ao sistema.

**Resultado obtido:** A aplicação redirecionou para `/dashboard`, exibindo o painel e o usuário Administrador QA.

**Status:** Aprovado.

---

## CT002 — Login com senha incorreta

**Pré-condição:** Usuário ativo cadastrado.

**Dados:**

- E-mail: admin@qa.local
- Senha: SenhaErrada123

**Passos:**

1. Acessar a tela de login.
2. Informar o e-mail válido.
3. Informar uma senha incorreta.
4. Clicar em Entrar.

**Resultado esperado:** Acesso negado e mensagem de erro.

**Resultado obtido:** A aplicação permaneceu na tela de login e exibiu a mensagem `Invalid email or password`. A requisição retornou HTTP 401.

**Status:** Aprovado.

**Observação:** A mensagem está em inglês, enquanto os campos da tela estão em português.

---

## CT003 — Login com campos vazios

**Passos:**

1. Acessar a tela de login.
2. Não preencher nenhum campo.
3. Clicar em Entrar.

**Resultado esperado:** Exibição da mensagem "Informe email e senha".

**Resultado obtido:** A aplicação permaneceu na tela de login e exibiu `Informe email e senha.`

**Status:** Aprovado.

---

## Observações para próximas rodadas

- A opção de mostrar ou ocultar a senha está presente na tela, mas seu funcionamento não foi verificado nesta rodada.
- O estado do botão durante o processamento, envios múltiplos e armazenamento do token no localStorage não foram verificados.
- Nenhum teste automatizado foi criado ou executado, e o seed não foi executado.
