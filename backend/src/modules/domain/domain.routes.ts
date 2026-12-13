import bcrypt from 'bcrypt';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { authenticate, authorize } from '../../middleware/authMiddleware.js';
import { AppError } from '../../middleware/errorHandler.js';

export const domainRouter = Router();
domainRouter.use(authenticate);

function parsePagination(request: { query: Record<string, unknown> }) {
  const page = Math.max(1, Number(request.query.page ?? 1) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(request.query.pageSize ?? 10) || 10));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

function validCpf(value: string) {
  const cpf = value.replace(/\D/g, '');
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf)) return false;
  const calculate = (digits: string, factor: number) => {
    const sum = [...digits].reduce((total, digit, index) => total + Number(digit) * (factor - index), 0);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return calculate(cpf.slice(0, 9), 10) === Number(cpf[9])
    && calculate(cpf.slice(0, 10), 11) === Number(cpf[10]);
}

const userSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/).optional(),
  role: z.enum(['ADMIN', 'USER']).default('USER'),
  active: z.boolean().default(true),
});

domainRouter.get('/users', authorize('ADMIN'), async (request, response, next) => {
  try {
    const { page, pageSize, skip, take } = parsePagination(request);
    const search = typeof request.query.search === 'string' ? request.query.search : '';
    const active = request.query.active === 'true' ? true : request.query.active === 'false' ? false : undefined;
    const where = {
      ...(active !== undefined ? { active } : {}),
      ...(search ? { OR: [{ name: { contains: search } }, { email: { contains: search } }] } : {}),
    };
    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, select: { id: true, name: true, email: true, role: true, active: true, createdAt: true } }),
      prisma.user.count({ where }),
    ]);
    response.json({ data: users, pagination: { page, pageSize, total } });
  } catch (error) { next(error); }
});

domainRouter.post('/users', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = userSchema.parse({ ...request.body, password: request.body.password });
    if (!payload.password) throw new AppError(422, 'Password is required', 'VALIDATION_ERROR');
    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing) throw new AppError(409, 'Email is already registered', 'EMAIL_ALREADY_EXISTS');
    const user = await prisma.user.create({
      data: { name: payload.name, email: payload.email, role: payload.role, active: payload.active, passwordHash: await bcrypt.hash(payload.password, 12) },
      select: { id: true, name: true, email: true, role: true, active: true },
    });
    response.status(201).json(user);
  } catch (error) { next(error); }
});

domainRouter.get('/users/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: request.params.id },
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true, updatedAt: true },
    });
    if (!user) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    response.json(user);
  } catch (error) { next(error); }
});

domainRouter.put('/users/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = userSchema.partial({ password: true }).parse(request.body);
    const existing = await prisma.user.findUnique({ where: { id: request.params.id } });
    if (!existing) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    if (payload.email) {
      const duplicate = await prisma.user.findUnique({ where: { email: payload.email } });
      if (duplicate && duplicate.id !== existing.id) throw new AppError(409, 'Email is already registered', 'EMAIL_ALREADY_EXISTS');
    }
    if (existing.role === 'ADMIN' && payload.active === false) {
      const activeAdmins = await prisma.user.count({ where: { role: 'ADMIN', active: true } });
      if (activeAdmins <= 1) throw new AppError(409, 'Cannot deactivate the last active administrator', 'LAST_ADMIN');
    }
    const user = await prisma.user.update({
      where: { id: existing.id },
      data: {
        ...(payload.name ? { name: payload.name } : {}),
        ...(payload.email ? { email: payload.email } : {}),
        ...(payload.role ? { role: payload.role } : {}),
        ...(payload.active !== undefined ? { active: payload.active } : {}),
        ...(payload.password ? { passwordHash: await bcrypt.hash(payload.password, 12) } : {}),
      },
      select: { id: true, name: true, email: true, role: true, active: true },
    });
    response.json(user);
  } catch (error) { next(error); }
});

domainRouter.delete('/users/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: request.params.id } });
    if (!user) throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    if (user.role === 'ADMIN' && user.active) {
      const activeAdmins = await prisma.user.count({ where: { role: 'ADMIN', active: true } });
      if (activeAdmins <= 1) throw new AppError(409, 'Cannot delete the last active administrator', 'LAST_ADMIN');
    }
    await prisma.user.delete({ where: { id: user.id } });
    response.status(204).send();
  } catch (error) { next(error); }
});

const customerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  cpf: z.string().trim(),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().min(8),
  address: z.string().trim().min(3),
  zipCode: z.string().trim().min(8),
  city: z.string().trim().min(2),
  state: z.string().trim().length(2).toUpperCase(),
  active: z.boolean().default(true),
});

domainRouter.get('/customers', async (request, response, next) => {
  try {
    const { page, pageSize, skip, take } = parsePagination(request);
    const search = typeof request.query.search === 'string' ? request.query.search : '';
    const active = request.query.active === 'true' ? true : request.query.active === 'false' ? false : undefined;
    const where = {
      ...(active !== undefined ? { active } : {}),
      ...(search ? { OR: [{ name: { contains: search } }, { email: { contains: search } }, { cpf: { contains: search } }] } : {}),
    };
    const [data, total] = await Promise.all([prisma.customer.findMany({ where, skip, take, orderBy: { name: 'asc' } }), prisma.customer.count({ where })]);
    response.json({ data, pagination: { page, pageSize, total } });
  } catch (error) { next(error); }
});

domainRouter.post('/customers', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = customerSchema.parse(request.body);
    payload.cpf = payload.cpf.replace(/\D/g, '');
    if (!validCpf(payload.cpf)) throw new AppError(422, 'Invalid CPF', 'INVALID_CPF');
    if (await prisma.customer.findUnique({ where: { cpf: payload.cpf } })) throw new AppError(409, 'CPF is already registered', 'CPF_ALREADY_EXISTS');
    if (await prisma.customer.findUnique({ where: { email: payload.email } })) throw new AppError(409, 'Email is already registered', 'EMAIL_ALREADY_EXISTS');
    response.status(201).json(await prisma.customer.create({ data: payload }));
  } catch (error) { next(error); }
});

domainRouter.get('/customers/:id', async (request, response, next) => {
  try {
    const customer = await prisma.customer.findUnique({ where: { id: request.params.id } });
    if (!customer) throw new AppError(404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
    response.json(customer);
  } catch (error) { next(error); }
});

domainRouter.put('/customers/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = customerSchema.partial().parse(request.body);
    const existing = await prisma.customer.findUnique({ where: { id: request.params.id } });
    if (!existing) throw new AppError(404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
    if (payload.cpf) {
      payload.cpf = payload.cpf.replace(/\D/g, '');
      if (!validCpf(payload.cpf)) throw new AppError(422, 'Invalid CPF', 'INVALID_CPF');
      const duplicate = await prisma.customer.findUnique({ where: { cpf: payload.cpf } });
      if (duplicate && duplicate.id !== existing.id) throw new AppError(409, 'CPF is already registered', 'CPF_ALREADY_EXISTS');
    }
    response.json(await prisma.customer.update({ where: { id: existing.id }, data: payload }));
  } catch (error) { next(error); }
});

domainRouter.delete('/customers/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const customer = await prisma.customer.findUnique({ where: { id: request.params.id }, include: { _count: { select: { orders: true } } } });
    if (!customer) throw new AppError(404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
    if (customer._count.orders > 0) throw new AppError(409, 'Customer has associated orders', 'CUSTOMER_HAS_ORDERS');
    await prisma.customer.delete({ where: { id: customer.id } });
    response.status(204).send();
  } catch (error) { next(error); }
});

const categorySchema = z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().max(500).optional(), active: z.boolean().default(true) });
domainRouter.get('/categories', async (request, response, next) => {
  try {
    const { page, pageSize, skip, take } = parsePagination(request);
    const search = typeof request.query.search === 'string' ? request.query.search : '';
    const where = search ? { name: { contains: search } } : {};
    const [data, total] = await Promise.all([prisma.category.findMany({ where, skip, take, include: { _count: { select: { products: true } } }, orderBy: { name: 'asc' } }), prisma.category.count({ where })]);
    response.json({ data, pagination: { page, pageSize, total } });
  } catch (error) { next(error); }
});

domainRouter.post('/categories', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = categorySchema.parse(request.body);
    if (await prisma.category.findUnique({ where: { name: payload.name } })) throw new AppError(409, 'Category name already exists', 'CATEGORY_ALREADY_EXISTS');
    response.status(201).json(await prisma.category.create({ data: payload }));
  } catch (error) { next(error); }
});

domainRouter.get('/categories/:id', async (request, response, next) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: request.params.id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw new AppError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
    response.json(category);
  } catch (error) { next(error); }
});

domainRouter.put('/categories/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = categorySchema.partial().parse(request.body);
    if (!await prisma.category.findUnique({ where: { id: request.params.id } })) throw new AppError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
    response.json(await prisma.category.update({ where: { id: request.params.id }, data: payload }));
  } catch (error) { next(error); }
});

domainRouter.delete('/categories/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const category = await prisma.category.findUnique({ where: { id: request.params.id }, include: { _count: { select: { products: true } } } });
    if (!category) throw new AppError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
    if (category._count.products > 0) throw new AppError(409, 'Category has associated products', 'CATEGORY_HAS_PRODUCTS');
    await prisma.category.delete({ where: { id: category.id } });
    response.status(204).send();
  } catch (error) { next(error); }
});

const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  sku: z.string().trim().min(2).max(50),
  description: z.string().trim().max(1000).optional(),
  categoryId: z.string().min(1),
  price: z.number().positive(),
  cost: z.number().nonnegative(),
  stockQuantity: z.number().int().nonnegative(),
  minimumStock: z.number().int().nonnegative(),
  active: z.boolean().default(true),
});

domainRouter.get('/products', async (request, response, next) => {
  try {
    const { page, pageSize, skip, take } = parsePagination(request);
    const search = typeof request.query.search === 'string' ? request.query.search : '';
    const active = request.query.active === 'true' ? true : request.query.active === 'false' ? false : undefined;
    const categoryId = typeof request.query.categoryId === 'string' ? request.query.categoryId : undefined;
    const where = {
      ...(active !== undefined ? { active } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(search ? { OR: [{ name: { contains: search } }, { sku: { contains: search } }] } : {}),
    };
    const [data, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take, include: { category: true }, orderBy: { name: 'asc' } }),
      prisma.product.count({ where }),
    ]);
    response.json({ data, pagination: { page, pageSize, total } });
  } catch (error) { next(error); }
});

domainRouter.post('/products', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = productSchema.parse(request.body);
    if (await prisma.product.findUnique({ where: { sku: payload.sku } })) throw new AppError(409, 'SKU is already registered', 'SKU_ALREADY_EXISTS');
    if (!await prisma.category.findUnique({ where: { id: payload.categoryId } })) throw new AppError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
    const product = await prisma.product.create({ data: payload, include: { category: true } });
    await prisma.stockMovement.create({ data: { productId: product.id, type: 'ENTRY', quantity: payload.stockQuantity, reason: 'Estoque inicial' } });
    response.status(201).json(product);
  } catch (error) { next(error); }
});

domainRouter.get('/products/:id', async (request, response, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: request.params.id },
      include: { category: true },
    });
    if (!product) throw new AppError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
    response.json(product);
  } catch (error) { next(error); }
});

domainRouter.put('/products/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = productSchema.partial().parse(request.body);
    const existing = await prisma.product.findUnique({ where: { id: request.params.id } });
    if (!existing) throw new AppError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
    if (payload.sku) {
      const duplicate = await prisma.product.findUnique({ where: { sku: payload.sku } });
      if (duplicate && duplicate.id !== existing.id) throw new AppError(409, 'SKU is already registered', 'SKU_ALREADY_EXISTS');
    }
    response.json(await prisma.product.update({ where: { id: existing.id }, data: payload, include: { category: true } }));
  } catch (error) { next(error); }
});

domainRouter.delete('/products/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: request.params.id }, include: { _count: { select: { orderItems: true } } } });
    if (!product) throw new AppError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
    if (product._count.orderItems > 0) throw new AppError(409, 'Product has associated orders', 'PRODUCT_HAS_ORDERS');
    await prisma.product.delete({ where: { id: product.id } });
    response.status(204).send();
  } catch (error) { next(error); }
});

domainRouter.get('/stock/movements', async (request, response, next) => {
  try {
    const { page, pageSize, skip, take } = parsePagination(request);
    const productId = typeof request.query.productId === 'string' ? request.query.productId : undefined;
    const type = typeof request.query.type === 'string' ? request.query.type : undefined;
    const where = {
      ...(productId ? { productId } : {}),
      ...(type ? { type: type as 'ENTRY' | 'EXIT' | 'ADJUSTMENT' | 'RETURN' } : {}),
    };
    const [data, total] = await Promise.all([
      prisma.stockMovement.findMany({ where, skip, take, include: { product: true, order: true }, orderBy: { date: 'desc' } }),
      prisma.stockMovement.count({ where }),
    ]);
    response.json({ data, pagination: { page, pageSize, total } });
  } catch (error) { next(error); }
});

domainRouter.post('/stock/movements', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = z.object({
      productId: z.string().min(1),
      type: z.enum(['ENTRY', 'EXIT', 'ADJUSTMENT', 'RETURN']),
      quantity: z.number().int().positive(),
      reason: z.string().trim().min(3).max(500),
      orderId: z.string().optional(),
    }).parse(request.body);
    const product = await prisma.product.findUnique({ where: { id: payload.productId } });
    if (!product) throw new AppError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
    if (payload.type === 'EXIT' && product.stockQuantity < payload.quantity) throw new AppError(409, 'Insufficient stock', 'INSUFFICIENT_STOCK');
    const movement = await prisma.$transaction(async (transaction) => {
      const nextQuantity = payload.type === 'ENTRY' || payload.type === 'RETURN'
        ? product.stockQuantity + payload.quantity
        : payload.type === 'EXIT'
          ? product.stockQuantity - payload.quantity
          : payload.quantity;
      await transaction.product.update({ where: { id: product.id }, data: { stockQuantity: nextQuantity } });
      return transaction.stockMovement.create({ data: payload, include: { product: true } });
    });
    response.status(201).json(movement);
  } catch (error) { next(error); }
});

const orderSchema = z.object({
  customerId: z.string().min(1),
  discount: z.number().nonnegative().max(100).default(0),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive(),
  })).min(1),
});

domainRouter.get('/orders', async (request, response, next) => {
  try {
    const { page, pageSize, skip, take } = parsePagination(request);
    const status = typeof request.query.status === 'string' ? request.query.status : undefined;
    const customerId = typeof request.query.customerId === 'string' ? request.query.customerId : undefined;
    const where = {
      ...(status ? { status: status as 'PENDING' | 'APPROVED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED' } : {}),
      ...(customerId ? { customerId } : {}),
    };
    const [data, total] = await Promise.all([
      prisma.order.findMany({ where, skip, take, include: { customer: true, items: { include: { product: true } } }, orderBy: { date: 'desc' } }),
      prisma.order.count({ where }),
    ]);
    response.json({ data, pagination: { page, pageSize, total } });
  } catch (error) { next(error); }
});

domainRouter.post('/orders', async (request, response, next) => {
  try {
    const payload = orderSchema.parse(request.body);
    const customer = await prisma.customer.findUnique({ where: { id: payload.customerId } });
    if (!customer || !customer.active) throw new AppError(422, 'Customer does not exist or is inactive', 'INVALID_CUSTOMER');

    const order = await prisma.$transaction(async (transaction) => {
      const productIds = [...new Set(payload.items.map((item) => item.productId))];
      const products = await transaction.product.findMany({ where: { id: { in: productIds } } });
      if (products.length !== productIds.length) throw new AppError(404, 'One or more products do not exist', 'PRODUCT_NOT_FOUND');

      let subtotal = 0;
      const orderItems: Array<{ productId: string; quantity: number; unitPrice: number; subtotal: number }> = [];
      for (const item of payload.items) {
        const product = products.find((candidate) => candidate.id === item.productId);
        if (!product || !product.active) throw new AppError(422, 'One or more products are inactive', 'INACTIVE_PRODUCT');
        if (item.quantity > product.stockQuantity) throw new AppError(409, `Insufficient stock for ${product.name}`, 'INSUFFICIENT_STOCK');
        const itemSubtotal = product.price * item.quantity;
        subtotal += itemSubtotal;
        orderItems.push({ productId: product.id, quantity: item.quantity, unitPrice: product.price, subtotal: itemSubtotal });
      }

      const discountAmount = subtotal * (payload.discount / 100);
      const total = subtotal - discountAmount;
      const number = `PED-${Date.now()}`;
      return transaction.order.create({
        data: {
          number,
          customerId: customer.id,
          subtotal,
          discount: discountAmount,
          total,
          status: 'PENDING',
          items: { create: orderItems },
        },
        include: { customer: true, items: { include: { product: true } } },
      });
    });
    response.status(201).json(order);
  } catch (error) { next(error); }
});

domainRouter.get('/orders/:id', async (request, response, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: request.params.id },
      include: { customer: true, items: { include: { product: true } }, movements: true },
    });
    if (!order) throw new AppError(404, 'Order not found', 'ORDER_NOT_FOUND');
    response.json(order);
  } catch (error) { next(error); }
});

domainRouter.put('/orders/:id', authorize('ADMIN'), async (request, response, next) => {
  try {
    const payload = z.object({ status: z.enum(['PENDING', 'APPROVED', 'PROCESSING', 'COMPLETED', 'CANCELLED']) }).parse(request.body);
    const order = await prisma.order.findUnique({ where: { id: request.params.id } });
    if (!order) throw new AppError(404, 'Order not found', 'ORDER_NOT_FOUND');
    if (order.status === 'CANCELLED' || order.status === 'COMPLETED') throw new AppError(409, 'Finalized orders cannot change status', 'ORDER_FINALIZED');
    response.json(await prisma.order.update({ where: { id: order.id }, data: { status: payload.status }, include: { customer: true, items: true } }));
  } catch (error) { next(error); }
});

domainRouter.post('/orders/:id/approve', authorize('ADMIN'), async (request, response, next) => {
  try {
    const order = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.order.findUnique({ where: { id: request.params.id }, include: { items: true } });
      if (!existing) throw new AppError(404, 'Order not found', 'ORDER_NOT_FOUND');
      if (existing.status !== 'PENDING') throw new AppError(409, 'Only pending orders can be approved', 'INVALID_ORDER_STATUS');
      if (existing.stockDeducted) throw new AppError(409, 'Stock has already been deducted', 'DUPLICATE_STOCK_MOVEMENT');
      for (const item of existing.items) {
        const product = await transaction.product.findUnique({ where: { id: item.productId } });
        if (!product || product.stockQuantity < item.quantity) throw new AppError(409, 'Insufficient stock', 'INSUFFICIENT_STOCK');
        await transaction.product.update({ where: { id: item.productId }, data: { stockQuantity: { decrement: item.quantity } } });
        await transaction.stockMovement.create({
          data: { productId: item.productId, orderId: existing.id, type: 'EXIT', quantity: item.quantity, reason: `Baixa do pedido ${existing.number}` },
        });
      }
      return transaction.order.update({ where: { id: existing.id }, data: { status: 'APPROVED', stockDeducted: true }, include: { customer: true, items: { include: { product: true } } } });
    });
    response.json(order);
  } catch (error) { next(error); }
});

domainRouter.post('/orders/:id/cancel', authorize('ADMIN'), async (request, response, next) => {
  try {
    const order = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.order.findUnique({ where: { id: request.params.id }, include: { items: true } });
      if (!existing) throw new AppError(404, 'Order not found', 'ORDER_NOT_FOUND');
      if (existing.status === 'CANCELLED') throw new AppError(409, 'Order is already cancelled', 'ORDER_ALREADY_CANCELLED');
      if (existing.status === 'COMPLETED') throw new AppError(409, 'Completed orders cannot be cancelled', 'ORDER_COMPLETED');
      if (existing.stockDeducted) {
        for (const item of existing.items) {
          await transaction.product.update({ where: { id: item.productId }, data: { stockQuantity: { increment: item.quantity } } });
          await transaction.stockMovement.create({
            data: { productId: item.productId, orderId: existing.id, type: 'RETURN', quantity: item.quantity, reason: `Devolucao do pedido ${existing.number}` },
          });
        }
      }
      return transaction.order.update({ where: { id: existing.id }, data: { status: 'CANCELLED', stockDeducted: false }, include: { customer: true, items: { include: { product: true } } } });
    });
    response.json(order);
  } catch (error) { next(error); }
});

domainRouter.get('/reports/summary', async (_request, response, next) => {
  try {
    const [sales, stock, customers, orders] = await Promise.all([
      prisma.order.aggregate({ where: { status: 'COMPLETED' }, _sum: { total: true }, _count: true }),
      prisma.product.findMany({ select: { stockQuantity: true, minimumStock: true } }),
      prisma.customer.count({ where: { active: true } }),
      prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    response.json({
      completedSales: sales._sum.total ?? 0,
      completedOrderCount: sales._count,
      activeCustomers: customers,
      lowStockCount: stock.filter((product) => product.stockQuantity < product.minimumStock).length,
      ordersByStatus: orders,
    });
  } catch (error) { next(error); }
});
