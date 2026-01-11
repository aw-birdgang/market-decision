# Prisma 아키텍처 가이드

## 개요

이 프로젝트는 **monorepo 구조**에서 Prisma를 **중앙 집중식으로 관리**합니다. `apps/api`와 `apps/worker` 두 프로젝트가 동일한 Prisma 스키마와 클라이언트를 공유합니다.

## 구조

```
market-decision/
├── packages/
│   └── data/                    # Prisma 중앙 관리 패키지
│       ├── prisma/
│       │   ├── schema.prisma    # 단일 Prisma 스키마 파일
│       │   └── migrations/      # 마이그레이션 파일들
│       └── src/
│           ├── prisma.ts        # Prisma Client 싱글톤 인스턴스
│           └── generated/       # Prisma Client 생성 파일
│               └── client/
├── apps/
│   ├── api/                     # API 프로젝트
│   │   └── package.json         # @market-decision/data 의존성
│   └── worker/                  # Worker 프로젝트
│       └── package.json         # @market-decision/data 의존성
```

## Prisma 관리 위치

### 중앙 관리: `packages/data`

**Prisma 스키마 파일**: `packages/data/prisma/schema.prisma`
- 단일 스키마 파일로 모든 모델 정의
- `apps/api`와 `apps/worker`가 공유

**Prisma Client 생성 위치**: `packages/data/src/generated/client`
- `prisma generate` 명령어로 생성
- 두 프로젝트가 동일한 클라이언트 사용

**Prisma Client 싱글톤**: `packages/data/src/prisma.ts`
```typescript
import { PrismaClient } from './generated/client';

// 싱글톤 패턴으로 Prisma 클라이언트 관리
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
```

## 사용 방법

### apps/api와 apps/worker에서 사용

두 프로젝트 모두 동일한 방식으로 Prisma를 사용합니다:

```typescript
// apps/api/src/main.ts
import { prisma } from '@market-decision/data';

// apps/worker/src/infrastructure/repositories/prisma-metric.repository.ts
import { prisma } from '@market-decision/data';
```

### 의존성 설정

**apps/api/package.json**:
```json
{
  "dependencies": {
    "@market-decision/data": "workspace:*"
  }
}
```

**apps/worker/package.json**:
```json
{
  "dependencies": {
    "@market-decision/data": "workspace:*"
  }
}
```

## Prisma 명령어

모든 Prisma 명령어는 `packages/data` 디렉토리에서 실행합니다:

```bash
# Prisma Client 생성
cd packages/data
pnpm prisma:generate

# 마이그레이션 생성
pnpm prisma:migrate

# Prisma Studio 실행
pnpm prisma:studio

# 프로덕션 마이그레이션 배포
pnpm prisma:migrate:deploy

# 시드 데이터 실행
pnpm prisma:seed
```

## 장점

### 1. 단일 소스 오브 트루스 (Single Source of Truth)
- 하나의 스키마 파일로 모든 모델 관리
- 스키마 변경 시 한 곳만 수정하면 됨

### 2. 타입 안정성
- 두 프로젝트가 동일한 타입 사용
- 타입 불일치 문제 방지

### 3. 마이그레이션 관리 용이
- 마이그레이션 파일이 한 곳에 집중
- 데이터베이스 스키마 버전 관리 용이

### 4. 코드 재사용
- Prisma Client 인스턴스를 공유
- 연결 풀 관리 효율적

## 주의사항

### 1. 스키마 변경 시

스키마를 변경하면:

1. **스키마 파일 수정**: `packages/data/prisma/schema.prisma`
2. **마이그레이션 생성**: `cd packages/data && pnpm prisma:migrate`
3. **Prisma Client 재생성**: `pnpm prisma:generate`
4. **프로젝트 재빌드**: `pnpm build`

### 2. 개발 환경

개발 환경에서는 `packages/data` 패키지가 watch 모드로 실행되어 자동으로 재빌드됩니다:

```bash
# 루트에서 실행
pnpm dev
```

### 3. 프로덕션 배포

프로덕션 배포 시:

1. `packages/data` 패키지가 먼저 빌드되어야 함
2. Prisma Client가 생성되어야 함
3. 마이그레이션이 실행되어야 함

```bash
# 빌드 순서
pnpm build  # packages/data가 먼저 빌드됨
cd packages/data && pnpm prisma:migrate:deploy
```

## 파일 구조 상세

### packages/data/package.json

```json
{
  "name": "@market-decision/data",
  "scripts": {
    "prisma:generate": "prisma generate --schema=./prisma/schema.prisma",
    "prisma:migrate": "prisma migrate dev --schema=./prisma/schema.prisma",
    "prisma:studio": "prisma studio --schema=./prisma/schema.prisma",
    "prisma:migrate:deploy": "prisma migrate deploy --schema=./prisma/schema.prisma"
  }
}
```

### packages/data/src/prisma.ts

```typescript
import { PrismaClient } from './generated/client';

// 싱글톤 패턴으로 Prisma 클라이언트 관리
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
```

## 요약

| 항목 | 위치 | 설명 |
|------|------|------|
| **Prisma 스키마** | `packages/data/prisma/schema.prisma` | 단일 스키마 파일 |
| **Prisma Client** | `packages/data/src/generated/client` | 생성된 클라이언트 |
| **Prisma 인스턴스** | `packages/data/src/prisma.ts` | 싱글톤 인스턴스 |
| **마이그레이션** | `packages/data/prisma/migrations/` | 마이그레이션 파일들 |
| **사용 위치** | `apps/api`, `apps/worker` | 두 프로젝트 모두 동일한 클라이언트 사용 |

## 결론

✅ **Prisma는 중앙 집중식으로 관리됩니다**
- `packages/data` 패키지에서 단일 스키마 관리
- `apps/api`와 `apps/worker`가 동일한 Prisma Client 공유
- 각 프로젝트에서 따로 관리하지 않음

이 구조는 monorepo에서 데이터베이스 스키마를 효율적으로 관리하는 모범 사례입니다.

