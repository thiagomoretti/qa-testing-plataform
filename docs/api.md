# Documentacao da API

Base URL: `http://localhost:3000`

## Autenticacao

Todas as requisicoes protegidas usam:

```http
Authorization: Bearer <jwt>
```

| Metodo | Endpoint | Acesso | Descricao |
|---|---|---|---|
| POST | `/api/auth/login` | Publico | Autentica e retorna JWT |
| POST | `/api/auth/register` | Publico | Cadastra usuario comum |
| GET | `/api/auth/me` | Autenticado | Retorna usuario atual |
| POST | `/api/auth/logout` | Autenticado | Informa logout bem-sucedido |
| GET | `/api/auth/admin-check` | Administrador | Valida acesso administrativo |

## Usuarios

| Metodo | Endpoint | Acesso |
|---|---|---|
| GET | `/api/users` | Administrador |
| GET | `/api/users/:id` | Administrador |
| POST | `/api/users` | Administrador |
| PUT | `/api/users/:id` | Administrador |
| DELETE | `/api/users/:id` | Administrador |

## Clientes

| Metodo | Endpoint | Acesso |
|---|---|---|
| GET | `/api/customers` | Autenticado |
| GET | `/api/customers/:id` | Autenticado |
| POST | `/api/customers` | Administrador |
| PUT | `/api/customers/:id` | Administrador |
| DELETE | `/api/customers/:id` | Administrador |

## Categorias

| Metodo | Endpoint | Acesso |
|---|---|---|
| GET | `/api/categories` | Autenticado |
| GET | `/api/categories/:id` | Autenticado |
| POST | `/api/categories` | Administrador |
| PUT | `/api/categories/:id` | Administrador |
| DELETE | `/api/categories/:id` | Administrador |

## Produtos

| Metodo | Endpoint | Acesso |
|---|---|---|
| GET | `/api/products` | Autenticado |
| GET | `/api/products/:id` | Autenticado |
| POST | `/api/products` | Administrador |
| PUT | `/api/products/:id` | Administrador |
| DELETE | `/api/products/:id` | Administrador |

## Pedidos

| Metodo | Endpoint | Acesso |
|---|---|---|
| GET | `/api/orders` | Autenticado |
| GET | `/api/orders/:id` | Autenticado |
| POST | `/api/orders` | Autenticado |
| PUT | `/api/orders/:id` | Administrador |
| POST | `/api/orders/:id/approve` | Administrador |
| POST | `/api/orders/:id/cancel` | Administrador |

## Estoque e relatorios

| Metodo | Endpoint | Acesso |
|---|---|---|
| GET | `/api/stock/movements` | Autenticado |
| POST | `/api/stock/movements` | Administrador |
| GET | `/api/reports/summary` | Autenticado |
| GET | `/api/dashboard` | Autenticado |

## Formato padrao de erro

```json
{
  "error": {
    "code": "EXEMPLO",
    "message": "Mensagem do erro",
    "details": []
  }
}
```

## Codigos HTTP utilizados

- `200`: requisicao bem-sucedida.
- `201`: recurso criado.
- `204`: recurso excluido sem corpo.
- `400`: requisicao malformada.
- `401`: autenticacao ausente ou invalida.
- `403`: usuario autenticado sem permissao.
- `404`: recurso inexistente.
- `409`: conflito de regra ou duplicidade.
- `422`: payload ou regra de negocio invalida.
- `500`: erro interno nao tratado.
