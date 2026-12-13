import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, MovementType, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.stockMovement.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { name: 'Administrador QA', email: 'admin@qa.local', passwordHash: await bcrypt.hash('Admin@123', 12), role: 'ADMIN', active: true },
      { name: 'Usuario QA 1', email: 'user@qa.local', passwordHash: await bcrypt.hash('User@123', 12), role: 'USER', active: true },
      { name: 'Usuario QA 2', email: 'usuario2@qa.local', passwordHash: await bcrypt.hash('User@123', 12), role: 'USER', active: true },
      { name: 'Usuario QA 3', email: 'usuario3@qa.local', passwordHash: await bcrypt.hash('User@123', 12), role: 'USER', active: false },
    ],
  });

  const customers = await Promise.all(
    Array.from({ length: 10 }, (_, index) =>
      prisma.customer.create({
        data: {
          name: `Cliente Teste ${index + 1}`,
          cpf: `${String(index + 1).padStart(11, '0')}`,
          email: `cliente${index + 1}@qa.local`,
          phone: `(11) 99999-${String(index + 1).padStart(4, '0')}`,
          address: `Rua Teste ${index + 1}`,
          zipCode: `01000-${String(index + 1).padStart(3, '0')}`,
          city: 'Sao Paulo',
          state: 'SP',
          active: true,
        },
      }),
    ),
  );

  const categoryNames = ['Eletronicos', 'Informatica', 'Escritorio', 'Acessorios', 'Casa'];
  const categories = await Promise.all(
    categoryNames.map((name, index) =>
      prisma.category.create({
        data: { name, description: `Categoria ${name}`, active: true },
      }),
    ),
  );

  const products = await Promise.all(
    Array.from({ length: 15 }, (_, index) =>
      prisma.product.create({
        data: {
          name: `Produto Teste ${index + 1}`,
          sku: `SKU-${String(index + 1).padStart(4, '0')}`,
          description: `Produto ficticio para testes ${index + 1}`,
          categoryId: categories[index % categories.length].id,
          price: 50 + index * 25,
          cost: 30 + index * 15,
          stockQuantity: index === 0 ? 3 : 20 + index * 3,
          minimumStock: 5,
          active: true,
        },
      }),
    ),
  );

  await Promise.all(
    products.map((product) =>
      prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: MovementType.ENTRY,
          quantity: product.stockQuantity,
          reason: 'Estoque inicial',
        },
      }),
    ),
  );

  const statuses = [
    OrderStatus.PENDING,
    OrderStatus.APPROVED,
    OrderStatus.PROCESSING,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
  ];

  for (let index = 0; index < 5; index += 1) {
    const product = products[index];
    const quantity = index + 1;
    const subtotal = product.price * quantity;
    const discount = index === 4 ? subtotal * 0.1 : 0;

    const order = await prisma.order.create({
      data: {
        number: `PED-${String(index + 1).padStart(6, '0')}`,
        customerId: customers[index].id,
        subtotal,
        discount,
        total: subtotal - discount,
        status: statuses[index],
        stockDeducted: statuses[index] === OrderStatus.APPROVED ||
          statuses[index] === OrderStatus.PROCESSING ||
          statuses[index] === OrderStatus.COMPLETED,
        items: {
          create: [{
            productId: product.id,
            quantity,
            unitPrice: product.price,
            subtotal,
          }],
        },
      },
    });

    if (order.stockDeducted) {
      await prisma.product.update({
        where: { id: product.id },
        data: { stockQuantity: { decrement: quantity } },
      });
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          orderId: order.id,
          type: MovementType.EXIT,
          quantity,
          reason: `Baixa do pedido ${order.number}`,
        },
      });
    }
  }

  console.log('Seed concluido: 4 usuarios, 10 clientes, 15 produtos, 5 categorias e 5 pedidos.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
