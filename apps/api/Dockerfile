# API Server Dockerfile

FROM node:20-alpine AS base

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl openssl-dev

# Install pnpm
RUN npm install -g pnpm

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/core/package.json ./packages/core/
COPY packages/data/package.json ./packages/data/
COPY packages/config/package.json ./packages/config/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma Client
WORKDIR /app/packages/data
RUN pnpm prisma:generate

# Build packages (core, data)
WORKDIR /app/packages/core
RUN pnpm build

WORKDIR /app/packages/data
RUN pnpm build

# Build API
WORKDIR /app/apps/api
RUN rm -rf dist && pnpm build

# Production stage
FROM node:20-alpine AS production

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl openssl-dev

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/core/package.json ./packages/core/
COPY packages/data/package.json ./packages/data/
COPY packages/config/package.json ./packages/config/

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Install prisma CLI for migrations
RUN npm install -g prisma@^5.7.1

# Copy built files
COPY --from=base /app/packages/data/prisma ./packages/data/prisma
COPY --from=base /app/packages/data/src/generated ./packages/data/src/generated
COPY --from=base /app/packages/core/dist ./packages/core/dist
COPY --from=base /app/packages/data/dist ./packages/data/dist
COPY --from=base /app/apps/api/dist ./apps/api/dist
# Copy Prisma generated client to dist location where compiled code expects it
COPY --from=base /app/packages/data/src/generated ./apps/api/dist/packages/data/src/generated

WORKDIR /app/apps/api

# Copy entrypoint script
COPY apps/api/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# Verify main.js exists before starting
RUN test -f dist/apps/api/src/main.js || (echo "ERROR: dist/apps/api/src/main.js not found" && find dist -name "main.js" && exit 1)

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]

