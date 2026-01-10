#!/bin/sh
# Docker Prisma Studio 컨테이너에서 데이터베이스 연결 확인

# 스크립트가 실행되는 디렉토리로 이동
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🔍 Checking Prisma Studio container database connection..."
echo ""

# check-db.ts 파일을 컨테이너의 올바른 위치에 복사하고 실행
docker compose -f docker-compose.dev.yml cp ../../packages/data/check-db.ts prisma-studio:/app/packages/data/check-db.ts
docker compose -f docker-compose.dev.yml exec prisma-studio sh -c "cd /app/packages/data && npx tsx check-db.ts"

