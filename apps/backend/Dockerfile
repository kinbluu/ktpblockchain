FROM oven/bun:1 AS deps
WORKDIR /app/apps/backend

COPY apps/backend/package.json apps/backend/bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1 AS runner
WORKDIR /app/apps/backend

ENV NODE_ENV=production

COPY --from=deps /app/apps/backend/node_modules ./node_modules
COPY apps/backend/package.json apps/backend/tsconfig.json apps/backend/drizzle.config.ts ./
COPY apps/backend/src ./src

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD bun -e "fetch('http://localhost:3001/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["bun", "run", "start"]
