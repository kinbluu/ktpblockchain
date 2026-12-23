FROM oven/bun:1 AS deps
WORKDIR /app

COPY frontend/package.json frontend/bun.lock ./

RUN bun install --frozen-lockfile

FROM oven/bun:1 AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY frontend ./frontend
COPY contracts ./contracts

ENV NODE_ENV=production

# Load contract addresses and build
RUN cd frontend && bun load-contracts.js && bun --bun run build

FROM oven/bun:1 AS runner
WORKDIR /app/frontend

ENV NODE_ENV=production

COPY --from=builder /app/node_modules /app/node_modules

# Copy built files
COPY --from=builder /app/frontend/dist ./dist
COPY --from=builder /app/frontend/package.json ./package.json
COPY --from=builder /app/frontend/server.ts ./server.ts

# Copy public directory if exists
COPY --from=builder /app/frontend/public ./public

# Copy database-related files for migrations and seeding
COPY --from=builder /app/frontend/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder /app/frontend/src ./src

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD bun run -e "fetch('http://localhost:3000').then(() => process.exit(0)).catch(() => process.exit(1))"

# Run database migrations and seed before starting the server
CMD bun run db:migrate && bun run db:seed && bun run start
