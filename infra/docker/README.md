# Docker Compose 설정

## 개발 환경 실행

로컬에서 개발할 때는 PostgreSQL과 Redis만 실행하고, API와 Worker는 로컬에서 직접 실행합니다.

```bash
# PostgreSQL과 Redis만 실행
docker compose -f docker-compose.dev.yml up -d

# 로컬에서 API 실행
cd ../../apps/api
pnpm dev

# 로컬에서 Worker 실행 (다른 터미널)
cd ../../apps/worker
pnpm dev
```

## 프로덕션 환경 실행 (전체 서비스)

모든 서비스를 Docker로 실행합니다.

```bash
# 전체 서비스 빌드 및 실행
docker compose up -d --build

# 로그 확인
docker compose logs -f api
docker compose logs -f worker

# 서비스 중지
docker compose down

# 볼륨까지 삭제 (데이터 삭제)
docker compose down -v
```

## 서비스 접속 정보

- **API 서버**: http://localhost:3000/api
- **Swagger 문서**: http://localhost:3000/api/docs
- **Prisma Studio**: http://localhost:5555 (DB 모니터링 및 관리)
- **PostgreSQL**: localhost:5432
  - User: postgres
  - Password: postgres
  - Database: market_decision
- **Redis**: localhost:6379

## 데이터베이스 관리

### 통합 DB 관리 스크립트 (권장)

모든 데이터베이스 작업을 통합 관리하는 스크립트를 사용할 수 있습니다:

```bash
cd infra/docker

# 데이터베이스 상태 확인
./db-manager.sh status

# 마이그레이션 실행 (자동 이름 생성)
./db-manager.sh migrate

# 마이그레이션 실행 (이름 지정)
./db-manager.sh migrate add_user_model

# Seed 실행
./db-manager.sh seed

# Prisma Client 재생성
./db-manager.sh regenerate

# 전체 업데이트 (마이그레이션 + 재생성 + 선택적 seed)
./db-manager.sh update

# 데이터베이스 리셋 (주의: 모든 데이터 삭제)
./db-manager.sh reset
```

### 개별 명령어

#### 마이그레이션

```bash
# 로컬에서 실행
cd ../../packages/data
pnpm prisma:migrate dev

# Docker 컨테이너 내에서 실행
docker compose -f docker-compose.dev.yml exec api sh -c "cd /app/packages/data && pnpm prisma:migrate dev"
```

#### Seed

```bash
# 로컬에서 실행
cd ../../packages/data
pnpm prisma:seed

# Docker 컨테이너 내에서 실행
./seed-docker.sh
```

## Prisma Studio 사용

Docker Compose로 실행하면 Prisma Studio가 자동으로 시작됩니다:

```bash
# 개발 환경 실행 (Prisma Studio 포함)
docker compose -f docker-compose.dev.yml up -d

# Prisma Studio 접속
# 브라우저에서 http://localhost:5555 열기
```

또는 로컬에서 직접 실행:

```bash
cd ../../packages/data
pnpm prisma:studio
```

## 참고사항

- 최신 Docker Desktop에서는 `docker compose` (하이픈 없이) 명령어를 사용합니다
- 구버전 Docker에서는 `docker-compose` (하이픈 있음)를 사용할 수 있습니다
