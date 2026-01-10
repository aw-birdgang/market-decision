// Prisma Client export
// This file exports the generated Prisma Client

import { PrismaClient } from './generated/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export { PrismaClient } from './generated/client';
export * from './generated/client';

