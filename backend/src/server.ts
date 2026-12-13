import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { swaggerSpec } from './config/swagger.js';
import { prisma } from './config/database.js';
import { authenticate } from './middleware/authMiddleware.js';
import { domainRouter } from './modules/domain/domain.routes.js';

const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    message: 'QA Testing Platform API is ready',
  });
});

app.get('/api/dashboard', authenticate, async (_request, response, next) => {
  try {
    const [
      users,
      customers,
      products,
      categories,
      orders,
      lowStockProducts,
      sales,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.customer.count(),
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count(),
      prisma.product.findMany({
        where: { active: true },
        select: { stockQuantity: true, minimumStock: true },
      }),
      prisma.order.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { total: true },
      }),
    ]);

    response.status(200).json({
      users,
      customers,
      products,
      categories,
      orders,
      lowStockProducts: lowStockProducts.filter(
        (product) => product.stockQuantity < product.minimumStock,
      ).length,
      totalSales: sales._sum.total ?? 0,
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/auth', authRouter);
app.use('/api', domainRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
  console.log(`Swagger listening on http://localhost:${env.PORT}/api/docs`);
});
