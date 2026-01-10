import { Injectable } from '@nestjs/common';
import { User, UserRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const result = await prisma.user.findUnique({
      where: { id },
    });

    if (!result) return null;

    return User.create({
      id: result.id,
      email: result.email,
      name: result.name,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await prisma.user.findUnique({
      where: { email },
    });

    if (!result) return null;

    return User.create({
      id: result.id,
      email: result.email,
      name: result.name,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findAll(): Promise<User[]> {
    const results = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return results.map((result) =>
      User.create({
        id: result.id,
        email: result.email,
        name: result.name,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      }),
    );
  }

  async create(user: User): Promise<User> {
    const result = await prisma.user.create({
      data: {
        id: user.id,
        email: user.email,
        name: user.name ?? undefined,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });

    return User.create({
      id: result.id,
      email: result.email,
      name: result.name,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async update(user: User): Promise<User> {
    const result = await prisma.user.update({
      where: { id: user.id },
      data: {
        email: user.email,
        name: user.name ?? undefined,
        updatedAt: new Date(),
      },
    });

    return User.create({
      id: result.id,
      email: result.email,
      name: result.name,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }
}

