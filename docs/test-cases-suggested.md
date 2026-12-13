# Casos de teste sugeridos

Esta lista serve como roteiro para exercicios manuais. Os casos podem ser executados pelo frontend, Postman, Cypress ou diretamente pela API.

## Autenticacao

| ID | Cenario | Resultado esperado |
|---|---|---|
| AUTH-01 | Login com administrador valido | `200`, JWT e usuario |
| AUTH-02 | Login com senha incorreta | `401`, credenciais invalidas |
| AUTH-03 | Login com email inexistente | `401`, credenciais invalidas |
| AUTH-04 | Login com campos vazios | `422` ou validacao visual |
| AUTH-05 | Usuario inativo tenta entrar | `401` |
| AUTH-06 | Usuario comum acessa rota administrativa | `403` |
| AUTH-07 | Pagina protegida sem token | Redirecionamento ou `401` |
| AUTH-08 | Logout | Token removido e rota de login |

## Usuarios

- Cadastrar usuario valido.
- Duplicar email.
- Alterar perfil de acesso.
- Desativar usuario ativo.
- Impedir exclusao do ultimo administrador ativo.
- Validar senha fraca.
- Aplicar pesquisa e paginacao.

## Clientes

- Cadastrar CPF valido.
- Rejeitar CPF invalido ou repetido.
- Rejeitar email invalido.
- Editar cliente ativo.
- Excluir cliente sem pedidos.
- Impedir exclusao de cliente com pedidos.

## Produtos

- Cadastrar com SKU unico.
- Rejeitar preco zero ou negativo.
- Rejeitar custo negativo.
- Rejeitar estoque negativo.
- Identificar estoque abaixo do minimo.
- Impedir novo pedido com produto inativo.

## Categorias

- Criar categoria valida.
- Impedir nome duplicado.
- Impedir exclusao com produtos vinculados.

## Pedidos

- Criar pedido com um item.
- Rejeitar pedido sem itens.
- Rejeitar cliente inativo.
- Rejeitar produto inativo.
- Rejeitar quantidade maior que estoque.
- Validar subtotal, desconto e total.
- Aprovar pedido e verificar baixa.
- Cancelar pedido aprovado e verificar devolucao.
- Aprovar pedido duas vezes.
- Cancelar pedido ja cancelado.

## Estoque

- Registrar entrada.
- Registrar saida valida.
- Rejeitar saida maior que estoque.
- Registrar ajuste.
- Registrar devolucao.
- Filtrar por produto e tipo.
- Confirmar relacionamento com pedido.

## API e seguranca

- Testar token ausente.
- Testar token invalido.
- Testar expiracao.
- Testar campos nulos e tipos incorretos.
- Testar paginacao com valores extremos.
- Testar pesquisa vazia e inexistente.
- Confirmar ausencia de `passwordHash` nas respostas publicas.
