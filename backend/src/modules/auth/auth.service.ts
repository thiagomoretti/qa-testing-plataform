import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import { authRepository } from './auth.repository.js';

export async function login(email: string, password: string) {
  const user = await authRepository.findByEmail(email);

  if (!user || !user.active) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };

  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as SignOptions);

  return {
    token,
    user: authRepository.toPublic(user),
  };
}

export async function register(data: { name: string; email: string; password: string }) {
  const existingUser = await authRepository.findByEmail(data.email);
  if (existingUser) {
    throw new AppError(409, 'Email is already registered', 'EMAIL_ALREADY_EXISTS');
  }

  const user = await authRepository.create(data);
  return authRepository.toPublic(user);
}

export async function getAuthenticatedUser(id: string) {
  const user = await authRepository.findById(id);
  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }
  return authRepository.toPublic(user);
}
