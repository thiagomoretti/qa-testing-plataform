import bcrypt from 'bcrypt';
import { prisma } from '../../config/database.js';
import type { AuthUser, PublicUser, UserRole } from './auth.types.js';

class AuthRepository {
  async findByEmail(email: string) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    return user as AuthUser | null;
  }

  async findById(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    return user as AuthUser | null;
  }

  async create(data: { name: string; email: string; password: string; role?: UserRole }) {
    const user = await prisma.user.create({
      data: {
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 12),
      role: data.role ?? 'USER',
      active: true,
      },
    });
    return user as AuthUser;
  }

  toPublic(user: AuthUser): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
    };
  }
}

export const authRepository = new AuthRepository();
