#!/bin/bash

# 초기 설정 스크립트

echo "🚀 Setting up Market Decision Platform..."

# 1. PostgreSQL과 Redis만 먼저 실행
echo "📦 Starting PostgreSQL and Redis..."
docker compose -f docker-compose.dev.yml up -d

# 2. 데이터베이스가 준비될 때까지 대기
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# 3. Prisma 마이그레이션 실행
echo "📊 Running Prisma migrations..."
cd ../../packages/data
pnpm prisma:migrate dev --name init
pnpm prisma:generate
cd ../../../infra/docker

echo "✅ Setup completed!"
echo ""
echo "Now you can:"
echo "  1. Run API server: cd ../../apps/api && pnpm dev"
echo "  2. Run Worker: cd ../../apps/worker && pnpm dev"
echo "  3. Or run full stack: docker compose up -d --build"

