# Modelo de dados

O banco utilizado e SQLite e esta localizado em `backend/prisma/dev.db`.

## Entidades

### User

- Identificador unico.
- Nome, email unico e hash da senha.
- Perfil `ADMIN` ou `USER`.
- Indicador ativo/inativo.
- Datas de criacao e atualizacao.

### Customer

- Identificador unico.
- Nome, CPF unico e email unico.
- Telefone e endereco.
- Cidade e estado.
- Indicador ativo/inativo.
- Relacao com pedidos.

### Category

- Identificador unico.
- Nome unico e descricao opcional.
- Indicador ativo/inativo.
- Relacao com produtos.

### Product

- Identificador unico.
- Nome e SKU unico.
- Categoria obrigatoria.
- Preco, custo e estoque atual.
- Estoque minimo.
- Indicador ativo/inativo.
- Relacoes com itens de pedido e movimentacoes.

### Order

- Identificador interno e numero unico.
- Cliente obrigatorio.
- Data, subtotal, desconto e total.
- Status da maquina de estados.
- Indicador de baixa de estoque.
- Relacao com itens e movimentacoes.

### OrderItem

- Identificador unico.
- Pedido e produto associados.
- Quantidade, preco unitario e subtotal.
- Restricao unica por combinacao de pedido e produto.

### StockMovement

- Identificador unico.
- Produto associado.
- Pedido opcional.
- Tipo `ENTRY`, `EXIT`, `ADJUSTMENT` ou `RETURN`.
- Quantidade, motivo e data.
