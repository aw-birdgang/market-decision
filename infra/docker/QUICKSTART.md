# 데이터베이스 빠른 시작 가이드

## 초기 설정

### 1. 데이터베이스 시작

```bash
cd infra/docker
docker compose -f docker-compose.dev.yml up -d postgres redis
```

### 2. 초기 마이그레이션 및 Seed

```bash
# 전체 업데이트 (마이그레이션 + 재생성 + seed)
./db-manager.sh update
```

또는 단계별로:

```bash
# 1. 마이그레이션
./db-manager.sh migrate init

# 2. Seed
./db-manager.sh seed
```

## 일상적인 개발 워크플로우

### 스키마 변경 후

```bash
# 1. Prisma 스키마 수정 (packages/data/prisma/schema.prisma)

# 2. 마이그레이션 생성 및 적용
./db-manager.sh migrate add_feature_name

# 3. Seed 업데이트 (필요시)
# packages/data/prisma/seed.ts 수정 후
./db-manager.sh seed
```

### Seed 데이터 추가/수정 후

```bash
# Seed 파일 수정 후
./db-manager.sh seed
```

### 데이터베이스 상태 확인

```bash
./db-manager.sh status
```

## 문제 해결

### 마이그레이션 충돌

```bash
# 마이그레이션 상태 확인
./db-manager.sh check

# 필요시 리셋 (주의: 모든 데이터 삭제)
./db-manager.sh reset
```

### Prisma Client 동기화 문제

```bash
./db-manager.sh regenerate
```

## 자주 사용하는 명령어

```bash
# 상태 확인
./db-manager.sh status

# 마이그레이션만 실행
./db-manager.sh migrate

# Seed만 실행
./db-manager.sh seed

# 전체 업데이트
./db-manager.sh update

# 도움말
./db-manager.sh help
```
