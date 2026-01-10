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
```
