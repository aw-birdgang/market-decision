# Worker Service Dockerfile

FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/worker/package.json ./apps/worker/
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

# Build Worker
WORKDIR /app/apps/worker
RUN rm -rf dist && pnpm build && test -f dist/main.js || (echo "ERROR: dist/main.js not found after build" && find dist -name "main.js" && exit 1)

# Production stage
FROM node:20-alpine AS production

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl openssl-dev

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/worker/package.json ./apps/worker/
COPY packages/core/package.json ./packages/core/
COPY packages/data/package.json ./packages/data/
COPY packages/config/package.json ./packages/config/

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy built files
COPY --from=base /app/packages/data/prisma ./packages/data/prisma
COPY --from=base /app/packages/data/src/generated ./packages/data/src/generated
COPY --from=base /app/packages/core/dist ./packages/core/dist
COPY --from=base /app/packages/data/dist ./packages/data/dist
COPY --from=base /app/apps/worker/dist ./apps/worker/dist
# Copy Prisma generated client to dist location where compiled code expects it
COPY --from=base /app/packages/data/src/generated ./apps/worker/dist/packages/data/src/generated

# Create workspace package symlinks in node_modules for production
# Use absolute paths to ensure symlinks work correctly
RUN mkdir -p apps/worker/node_modules/@market-decision && \
    ln -sf /app/packages/core apps/worker/node_modules/@market-decision/core && \
    ln -sf /app/packages/data apps/worker/node_modules/@market-decision/data

WORKDIR /app/apps/worker

CMD ["node", "dist/main.js"]

