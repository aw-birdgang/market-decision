// Prisma Client export
// This file exports the generated Prisma Client

import { PrismaClient } from './generated/client';

// 싱글톤 패턴으로 Prisma 클라이언트 관리
// 여러 인스턴스 생성 시 연결 풀 문제 방지
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

// 개발 환경에서 핫 리로드 시 새 인스턴스 생성 방지
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// 애플리케이션 종료 시 Prisma 클라이언트 연결 종료
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

export { PrismaClient } from './generated/client';
export * from './generated/client';

