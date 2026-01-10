#!/bin/sh
# 데이터베이스 마이그레이션 실행 스크립트

# 스크립트가 실행되는 디렉토리로 이동
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🔄 Running database migrations..."
echo ""

# API 컨테이너에서 마이그레이션 실행
docker compose -f docker-compose.dev.yml exec api sh -c "cd /app/packages/data && pnpm prisma:migrate dev --name add_user_model"

echo ""
echo "✅ Migration completed!"
echo "💡 If you need to reset the database, run: docker compose -f docker-compose.dev.yml down -v"

