import { Router } from 'express';
import type { NextFunction, Response } from 'express';
import {
  authenticate,
  authorize,
  type AuthenticatedRequest,
} from '../../middleware/authMiddleware.js';
import { loginSchema, registerSchema } from './auth.schemas.js';
import { getAuthenticatedUser, login, register } from './auth.service.js';

export const authRouter = Router();

authRouter.post('/login', async (request, response, next: NextFunction) => {
  try {
    const payload = loginSchema.parse(request.body);
    response.status(200).json(await login(payload.email, payload.password));
  } catch (error) {
    next(error);
  }
});

authRouter.post('/register', async (request, response, next: NextFunction) => {
  try {
    const payload = registerSchema.parse(request.body);
    response.status(201).json(await register(payload));
  } catch (error) {
    next(error);
  }
});

authRouter.get('/me', authenticate, async (request: AuthenticatedRequest, response: Response, next: NextFunction) => {
  try {
    if (!request.user) return;
    response.status(200).json(await getAuthenticatedUser(request.user.sub));
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', authenticate, (_request: AuthenticatedRequest, response: Response) => {
  response.status(200).json({ message: 'Logout successful' });
});

authRouter.get(
  '/admin-check',
  authenticate,
  authorize('ADMIN'),
  (_request: AuthenticatedRequest, response: Response) => {
    response.status(200).json({ message: 'Administrator access granted' });
  },
);
