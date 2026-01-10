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
- **PostgreSQL**: localhost:5432
  - User: postgres
  - Password: postgres
  - Database: market_decision
- **Redis**: localhost:6379

## Prisma 마이그레이션

Docker로 실행하기 전에 Prisma 마이그레이션을 실행해야 합니다:

```bash
cd ../../packages/data
pnpm prisma:migrate
```

또는 Docker 컨테이너 내에서 실행:

```bash
docker compose exec api sh -c "cd /app/packages/data && pnpm prisma:migrate"
```

## 참고사항

- 최신 Docker Desktop에서는 `docker compose` (하이픈 없이) 명령어를 사용합니다
- 구버전 Docker에서는 `docker-compose` (하이픈 있음)를 사용할 수 있습니다
