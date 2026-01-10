#!/bin/sh
set -e

echo "Running database migrations..."
cd /app/packages/data
prisma migrate deploy --schema=./prisma/schema.prisma || echo "Migration failed or already applied"

echo "Starting API server..."
cd /app/apps/api
exec node dist/apps/api/src/main.js

