# Data

데이터 모델, DTO, 스키마 정의

- Prisma 스키마 및 타입
- Validation 스키마 (Zod, Joi 등)
- DTO 정의

## 환경 변수 설정

Prisma는 다음 순서로 `.env` 파일을 찾습니다:
1. 현재 작업 디렉토리 (`packages/data/`)
2. `schema.prisma` 파일이 있는 디렉토리
3. 프로젝트 루트

**권장 위치**: `packages/data/.env`

1. `env.sample` 파일을 `.env`로 복사하세요:
   ```bash
   cp env.sample .env
   ```

2. `.env` 파일에서 `DATABASE_URL`을 실제 데이터베이스 연결 정보로 수정하세요.

## Prisma 명령어

```bash
# 마이그레이션 생성 및 적용
pnpm prisma:migrate dev

# Prisma Client 생성
pnpm prisma:generate

# Prisma Studio 실행 (데이터베이스 GUI)
pnpm prisma:studio

# 데이터베이스 시드 실행 (초기 데이터 삽입)
pnpm prisma:seed
```

## 데이터베이스 시드 (Seed)

프로젝트에는 샘플 데이터를 생성하는 seed 파일이 포함되어 있습니다.

### 시드 실행

```bash
# 직접 실행
pnpm prisma:seed

# 또는 Prisma 명령어로 실행
npx prisma db seed
```

### 시드 내용

- **자산 (Assets)**: 주요 암호화폐(BTC, ETH, BNB, SOL, ADA) 및 주식(AAPL, GOOGL, MSFT, TSLA, NVDA)
- **메트릭 (Metrics)**: 각 자산에 대한 최근 7일치 샘플 가격 데이터
- **시간대별 데이터**: 암호화폐는 M15, H1, H4, 주식은 D1 시간대

### 시드 파일 수정

`prisma/seed.ts` 파일을 수정하여 원하는 초기 데이터를 추가할 수 있습니다.
