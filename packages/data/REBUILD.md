# Data Package 재빌드 가이드

## 문제 상황
API에서 DB 접근이 안 되는 경우, `packages/data` 패키지가 제대로 빌드되지 않았을 수 있습니다.

## 해결 방법

### 1. Prisma 클라이언트 재생성
```bash
cd packages/data
pnpm prisma:generate
```

### 2. TypeScript 빌드
```bash
cd packages/data
pnpm build
```

또는 루트에서:
```bash
pnpm --filter @market-decision/data build
```

### 3. 전체 재빌드 (권장)
```bash
# 루트 디렉토리에서
pnpm build
```

## 확인 사항

### Prisma 클라이언트 생성 확인
```bash
ls -la packages/data/src/generated/client/index.js
ls -la packages/data/dist/generated/client/index.js
```

### 빌드된 prisma.js 확인
```bash
# 싱글톤 패턴이 적용되었는지 확인
grep "globalForPrisma" packages/data/dist/prisma.js
```

### 런타임 확인
개발 모드에서는 TypeScript를 직접 실행하므로 `src` 폴더를 사용합니다.
프로덕션 모드에서는 `dist` 폴더를 사용합니다.

## 주의사항
- `packages/data`를 수정한 후에는 반드시 재빌드해야 합니다
- Prisma 스키마를 변경한 후에는 `prisma:generate`를 실행해야 합니다
- Docker를 사용하는 경우, 이미지를 다시 빌드해야 합니다

