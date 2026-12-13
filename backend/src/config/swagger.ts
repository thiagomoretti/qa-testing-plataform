import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'QA Testing Platform API',
      version: '1.0.0',
      description: 'REST API para o laboratorio de QA',
    },
    servers: [{ url: 'http://localhost:3000' }],
    paths: {
      '/api/health': {
        get: {
          summary: 'Health check',
          responses: { '200': { description: 'API available' } },
        },
      },
      '/api/auth/login': {
        post: {
          summary: 'Authenticate a user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', format: 'password' },
                  },
                },
              },
            },
          },
          responses: { '200': { description: 'JWT and public user data' } },
        },
      },
      '/api/auth/register': {
        post: {
          summary: 'Register a common user',
          responses: { '201': { description: 'Public user data' } },
        },
      },
      '/api/auth/me': {
        get: {
          summary: 'Get the authenticated user',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Public user data' } },
        },
      },
      '/api/auth/logout': {
        post: {
          summary: 'Logout',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Logout successful' } },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [],
});
