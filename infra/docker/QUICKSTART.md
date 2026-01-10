# Quick Start Guide

## 개발 환경 실행

### 방법 1: Docker Compose로 모든 서비스 실행 (권장)

모든 서비스(PostgreSQL, Redis, API, Worker)를 Docker로 실행:

```bash
cd infra/docker
docker compose -f docker-compose.dev.yml up -d --build
```

**주의**: 코드 변경 시 재빌드가 필요합니다:
```bash
docker compose -f docker-compose.dev.yml up -d --build
```

### 방법 2: Docker로 인프라만 실행, 앱은 로컬 실행 (개발에 유리)

PostgreSQL과 Redis만 Docker로 실행하고, API와 Worker는 로컬에서 실행 (코드 변경 시 자동 반영):

#### 1단계: PostgreSQL과 Redis 실행

```bash
cd infra/docker
docker compose -f docker-compose.dev.yml up -d postgres redis
```

#### 2단계: Prisma 마이그레이션 실행

```bash
cd ../../packages/data
cp env.sample .env
pnpm prisma:migrate dev
pnpm prisma:generate
```

#### 3단계: API 서버 실행 (새 터미널)

```bash
cd apps/api
cp env.sample .env
pnpm dev
```

API 서버가 http://localhost:3000/api 에서 실행됩니다.
Swagger 문서: http://localhost:3000/api/docs

#### 4단계: Worker 실행 (선택사항, 새 터미널)

```bash
cd apps/worker
cp env.sample .env
pnpm dev
```

## 전체 서비스 Docker 실행

모든 서비스를 Docker로 실행하려면:

```bash
cd infra/docker

# 빌드 및 실행
docker compose up -d --build

# 로그 확인
docker compose logs -f api
docker compose logs -f worker

# 중지
docker compose down
```

## 접속 정보

- **API 서버**: http://localhost:3000/api
- **Swagger 문서**: http://localhost:3000/api/docs
- **PostgreSQL**: localhost:5432
  - User: `postgres`
  - Password: `postgres`
  - Database: `market_decision`
- **Redis**: localhost:6379

## 서비스 관리

### 특정 서비스만 실행/중지

```bash
# PostgreSQL과 Redis만 실행
docker compose -f docker-compose.dev.yml up -d postgres redis

# API만 재시작
docker compose -f docker-compose.dev.yml restart api

# Worker만 재시작
docker compose -f docker-compose.dev.yml restart worker

# 모든 서비스 중지
docker compose -f docker-compose.dev.yml down

# 볼륨까지 삭제 (데이터 초기화)
docker compose -f docker-compose.dev.yml down -v
```

### 로그 확인

```bash
# 모든 서비스 로그
docker compose -f docker-compose.dev.yml logs -f

# 특정 서비스 로그
docker compose -f docker-compose.dev.yml logs -f api
docker compose -f docker-compose.dev.yml logs -f worker
```

## 문제 해결

### Docker 명령어가 작동하지 않는 경우

최신 Docker Desktop에서는 `docker compose` (하이픈 없이)를 사용합니다.
구버전에서는 `docker-compose` (하이픈 있음)를 사용할 수 있습니다.

### Prisma 마이그레이션 오류

```bash
# Prisma Client 재생성
cd packages/data
pnpm prisma:generate

# 마이그레이션 재실행
pnpm prisma:migrate dev
```

### 포트 충돌

다른 서비스가 3000, 5432, 6379 포트를 사용 중인지 확인하세요.

