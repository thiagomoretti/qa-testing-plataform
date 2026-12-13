# Regras de negocio

## Autenticacao e usuarios

- Senhas sao armazenadas com hash bcrypt.
- Login aceita apenas usuarios ativos.
- E-mail deve ser unico e valido.
- Senha deve conter tamanho minimo, maiuscula, minuscula, numero e caractere especial.
- Nao pode excluir ou desativar o ultimo administrador ativo.

## Clientes

- Nome e dados obrigatorios devem ser informados.
- CPF deve ser valido e unico.
- Email deve ser valido e unico.
- Cliente inativo nao pode receber novos pedidos.
- Cliente com pedidos associados nao pode ser excluido.

## Categorias

- Nome da categoria deve ser unico.
- Categoria vinculada a produtos nao pode ser excluida.

## Produtos

- SKU deve ser unico.
- Preco de venda deve ser maior que zero.
- Custo nao pode ser negativo.
- Quantidade e estoque minimo nao podem ser negativos.
- Produto inativo nao pode participar de novos pedidos.
- Estoque abaixo do minimo gera indicador de alerta.

## Pedidos

- Deve existir pelo menos um item.
- Cliente deve existir e estar ativo.
- Cada produto deve existir e estar ativo.
- Quantidade deve ser maior que zero.
- Quantidade solicitada nao pode superar o estoque.
- Subtotal e total devem ser calculados pelo backend.
- Desconto percentual e limitado a uma configuracao explicita no payload.
- Aprovar realiza baixa atomica do estoque.
- Cancelar pedido aprovado realiza devolucao atomica.
- Nenhuma movimentacao pode ser aplicada duas vezes.
- Operacoes de estoque usam transacoes Prisma.
