#!/bin/sh
# 안전한 데이터베이스 마이그레이션 스크립트
# 기존 Watchlist 데이터가 있는 경우를 처리

# 스크립트가 실행되는 디렉토리로 이동
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🔄 Running safe database migration..."
echo ""

# 1. 기존 Watchlist 데이터 확인
echo "📋 Checking existing Watchlist data..."
WATCHLIST_COUNT=$(docker compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -d market_decision -t -c "SELECT COUNT(*) FROM \"Watchlist\";" | tr -d ' ')

if [ "$WATCHLIST_COUNT" -gt 0 ]; then
  echo "⚠️  Found $WATCHLIST_COUNT existing Watchlist records"
  echo "💡 These records will need User IDs that exist in the User table"
  echo ""
  echo "Options:"
  echo "  1. Create temporary users for existing userIds"
  echo "  2. Delete existing Watchlist data (recommended for development)"
  echo "  3. Continue migration (may fail if userIds don't match)"
  echo ""
  read -p "Choose option (1/2/3): " choice
  
  case $choice in
    1)
      echo "Creating temporary users for existing userIds..."
      docker compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -d market_decision <<EOF
-- Create temporary users for existing userIds
INSERT INTO "User" (id, email, "createdAt", "updatedAt")
SELECT DISTINCT 
  "userId" as id,
  'temp_' || "userId" || '@example.com' as email,
  NOW() as "createdAt",
  NOW() as "updatedAt"
FROM "Watchlist"
WHERE "userId" NOT IN (SELECT id FROM "User")
ON CONFLICT (id) DO NOTHING;
EOF
      echo "✅ Temporary users created"
      ;;
    2)
      echo "⚠️  Deleting existing Watchlist data..."
      docker compose -f docker-compose.dev.yml exec -T postgres psql -U postgres -d market_decision -c "DELETE FROM \"Watchlist\";"
      echo "✅ Watchlist data deleted"
      ;;
    3)
      echo "Continuing with migration..."
      ;;
  esac
else
  echo "✅ No existing Watchlist data found"
fi

echo ""
echo "🔄 Running Prisma migration..."

# 2. 마이그레이션 실행
docker compose -f docker-compose.dev.yml exec api sh -c "cd /app/packages/data && pnpm prisma:migrate dev --name add_user_model"

echo ""
echo "✅ Migration completed!"
echo ""
echo "📝 Next steps:"
echo "  1. Run seed to create sample users: ./seed-docker.sh"
echo "  2. Check Prisma Studio: http://localhost:5555"

