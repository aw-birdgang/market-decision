#!/bin/sh
# Docker 컨테이너 내에서 seed 실행

# 스크립트가 실행되는 디렉토리로 이동
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🌱 Running seed in Docker container..."
echo ""

# Prisma Studio 컨테이너에서 seed 실행 (base 스테이지이므로 tsx가 있음)
docker compose -f docker-compose.dev.yml exec prisma-studio sh -c "cd /app/packages/data && pnpm prisma:seed"

echo ""
echo "✅ Seed completed!"
echo "💡 Now check Prisma Studio at http://localhost:5555"

