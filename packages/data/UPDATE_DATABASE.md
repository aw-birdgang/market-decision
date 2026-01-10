# 데이터베이스 업데이트 가이드

User 모델이 추가되었으므로 기존 데이터베이스를 업데이트해야 합니다.

## 업데이트 순서

### 1. Prisma 마이그레이션 생성 및 적용

#### 로컬에서 실행:
```bash
cd packages/data
pnpm prisma:migrate dev --name add_user_model
```

#### Docker에서 실행:
```bash
cd infra/docker
./migrate.sh
```

또는 직접 실행:
```bash
docker compose -f infra/docker/docker-compose.dev.yml exec api sh -c "cd /app/packages/data && pnpm prisma:migrate dev --name add_user_model"
```

### 2. Prisma Client 재생성

```bash
cd packages/data
pnpm prisma:generate
```

### 3. 패키지 빌드

```bash
# Core 패키지 빌드
cd packages/core
pnpm build

# Data 패키지 빌드
cd packages/data
pnpm build
```

### 4. Seed 데이터 업데이트 (선택사항)

새로 추가된 User 데이터를 포함하여 seed를 실행:

#### 로컬에서:
```bash
cd packages/data
pnpm prisma:seed
```

#### Docker에서:
```bash
cd infra/docker
./seed-docker.sh
```

## 주의사항

⚠️ **기존 데이터 보존**: 
- 마이그레이션은 기존 데이터를 보존합니다
- Watchlist의 기존 `userId` 문자열은 그대로 유지됩니다
- User 모델과 Watchlist의 관계는 새로 생성되는 데이터부터 적용됩니다

⚠️ **데이터베이스 초기화가 필요한 경우**:
```bash
# Docker 볼륨 삭제 (모든 데이터 삭제)
docker compose -f infra/docker/docker-compose.dev.yml down -v

# 다시 시작
docker compose -f infra/docker/docker-compose.dev.yml up --build
```

## 확인

마이그레이션 후 확인:

```bash
# Prisma Studio에서 확인
# http://localhost:5555

# 또는 스크립트로 확인
cd packages/data
pnpm prisma:check
```

## 문제 해결

### 마이그레이션 충돌이 발생하는 경우

기존 Watchlist 데이터의 `userId`가 User 테이블에 없는 경우 마이그레이션이 실패할 수 있습니다.

해결 방법:
1. 기존 Watchlist 데이터를 임시로 백업
2. Watchlist 데이터 삭제
3. 마이그레이션 실행
4. User 데이터 생성
5. Watchlist 데이터 복원 (userId를 User.id로 매핑)

또는:

```bash
# 마이그레이션 파일을 수동으로 수정하여
# Watchlist.userId를 nullable로 만들거나
# 외래 키 제약 조건을 나중에 추가하도록 변경
```

