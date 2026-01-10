#!/bin/bash

# Prisma 마이그레이션 실행 스크립트

echo "Running Prisma migrations..."

docker compose exec api sh -c "cd /app/packages/data && pnpm prisma:migrate deploy"

echo "Migrations completed!"

