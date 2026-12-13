import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';

export interface AuthPayload {
  sub: string;
  role: 'ADMIN' | 'USER';
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export function authenticate(request: AuthenticatedRequest, _response: Response, next: NextFunction) {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    throw new AppError(401, 'Authentication token is required', 'UNAUTHORIZED');
  }

  try {
    request.user = jwt.verify(
      authorization.slice('Bearer '.length),
      env.JWT_SECRET,
    ) as AuthPayload;
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired authentication token', 'INVALID_TOKEN');
  }
}

export function authorize(...roles: AuthPayload['role'][]) {
  return (request: AuthenticatedRequest, _response: Response, next: NextFunction) => {
    if (!request.user) {
      throw new AppError(401, 'Authentication token is required', 'UNAUTHORIZED');
    }

    if (!roles.includes(request.user.role)) {
      throw new AppError(403, 'You do not have permission to perform this action', 'FORBIDDEN');
    }

    next();
  };
}
