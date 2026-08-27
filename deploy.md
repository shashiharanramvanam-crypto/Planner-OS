Markdown
# deploy.md — DevOps, CI/CD Pipelines & Production Infrastructure

## 1. Multi-Stage Dockerfile & Containerization

### 1.1 Production Next.js 14 Standalone Container (`Dockerfile`)
```dockerfile
# syntax=docker/dockerfile:1.4

# Step 1: Base image
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Step 2: Dependencies layer
FROM base AS deps
COPY package.json package-lock.json ./
COPY prisma ./prisma/
RUN npm ci

# Step 3: Builder layer
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client & Build Next.js in Standalone Mode
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
RUN npx prisma generate
RUN npm run build

# Step 4: Production runner layer
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root system user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy runtime assets from builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]
1.2 Local Development Orchestration (docker-compose.yml)
YAML
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: builder
    container_name: planner_os_app
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres_secret@postgres:5432/planner_os?schema=public
      - AUTH_SECRET=K/VuDKUuMrf0XueNMjfHjTR7/LfLJy3Skd0RqjSlC4U=
      - NEXTAUTH_URL=http://localhost:3000
      - CRON_SECRET=a7067ad24b4e0f344bd0a7853dca96b0
    depends_on:
      postgres:
        condition: service_healthy
    command: npm run dev

  postgres:
    image: postgres:16-alpine
    container_name: planner_os_postgres
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres_secret
      POSTGRES_DB: planner_os
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
2. GitHub Actions CI/CD Pipeline (.github/workflows/deploy.yml)
YAML
name: Production CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  validate-and-test:
    name: Lint, Typecheck & Test
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test_user
          POSTGRES_PASSWORD: test_password
          POSTGRES_DB: test_db
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 5s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Checkout Source
        uses: actions/checkout@v4

      - name: Setup Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Validate Database Schema
        run: npx prisma validate

      - name: Generate Prisma Client
        run: npx prisma generate
        env:
          DATABASE_URL: postgresql://test_user:test_password@localhost:5432/test_db?schema=public

      - name: Static Typecheck
        run: npx tsc --noEmit

      - name: ESLint Code Quality
        run: npm run lint

      - name: Security Vulnerability Audit
        run: npm audit --audit-level=high

      - name: Execute Migrations on Test DB
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test_user:test_password@localhost:5432/test_db?schema=public

      - name: Run Build Test
        run: npm run build
        env:
          DATABASE_URL: postgresql://test_user:test_password@localhost:5432/test_db?schema=public
          AUTH_SECRET: K/VuDKUuMrf0XueNMjfHjTR7/LfLJy3Skd0RqjSlC4U=
          NEXTAUTH_URL: http://localhost:3000
          CRON_SECRET: a7067ad24b4e0f344bd0a7853dca96b0
          AWS_REGION: us-east-1
          S3_BUCKET_NAME: planner-os-test-vault
          S3_ENDPOINT: [https://s3.us-east-1.amazonaws.com](https://s3.us-east-1.amazonaws.com)
          S3_ACCESS_KEY_ID: test_s3_key
          S3_SECRET_ACCESS_KEY: test_s3_secret
          NEXT_PUBLIC_CDN_URL: [https://cdn.planner-os.com](https://cdn.planner-os.com)

  deploy:
    name: Production Release
    needs: validate-and-test
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Source
        uses: actions/checkout@v4

      - name: Deploy to Vercel (or Cloud Target)
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          scope: ${{ secrets.VERCEL_ORG_ID }}
3. Environment Variable Schema & Runtime Validator
3.1 Strict Schema (src/lib/env.mjs)
JavaScript
import { z } from 'zod';

const envSchema = z.object({
  // Database Connection
  DATABASE_URL: z.string().url(),

  // Authentication
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters long"),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),

  // Midnight Rollover Cron Secret
  CRON_SECRET: z.string().min(16, "CRON_SECRET must be at least 16 characters long"),

  // Cloudflare R2 / AWS S3 Object Storage
  AWS_REGION: z.string().default("auto"),
  S3_BUCKET_NAME: z.string().min(1),
  S3_ENDPOINT: z.string().url().optional(),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),

  // Public CDN URL
  NEXT_PUBLIC_CDN_URL: z.string().url(),

  // Node Environment
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("❌ Invalid environment variables:", _env.error.format());
  throw new Error("Invalid environment configuration. Check logs for details.");
}

export const env = _env.data;
3.2 Template File (.env.example / .env)
Ini, TOML
# Supabase PostgreSQL Connection String (Transaction Pooler / Direct)
DATABASE_URL="postgresql://postgres:[YOUR-PROJECT-REF]:FrOXBjcCtwZLLOEN@aws-0-[YOUR-REGION][.pooler.supabase.com:6543/postgres?pgbouncer=true](https://.pooler.supabase.com:6543/postgres?pgbouncer=true)"

# Auth.js / NextAuth Session Secret
AUTH_SECRET="K/VuDKUuMrf0XueNMjfHjTR7/LfLJy3Skd0RqjSlC4U="
NEXTAUTH_URL="http://localhost:3000"

# Automated Midnight Rollover Cron Token
CRON_SECRET="a7067ad24b4e0f344bd0a7853dca96b0"

# S3 / Cloudflare R2 Object Storage (25MB Course Vault Uploads)
AWS_REGION="auto"
S3_BUCKET_NAME="planner-os-vault-prod"
S3_ENDPOINT="https://<accountid>.r2.cloudflarestorage.com"
S3_ACCESS_KEY_ID="your_storage_access_key_id"
S3_SECRET_ACCESS_KEY="your_storage_secret_access_key"

# Public Storage CDN
NEXT_PUBLIC_CDN_URL="[https://cdn.planner-os.com](https://cdn.planner-os.com)"

# Runtime Environment
NODE_ENV="development"
4. Health Checks, Telemetry & Disaster Recovery
4.1 System Health Check Endpoint (src/app/api/health/route.ts)
TypeScript
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const startTime = Date.now();

  try {
    // 1. Verify PostgreSQL Connectivity
    await prisma.$queryRaw`SELECT 1`;

    const latency = Date.now() - startTime;

    return NextResponse.json(
      {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        latencyMs: latency,
        services: {
          database: 'connected',
          runtime: 'operational',
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown database error',
        services: {
          database: 'disconnected',
          runtime: 'degraded',
        },
      },
      { status: 503 }
    );
  }
}
4.2 Disaster Recovery & Rollback Protocols
Automated Database Backups:

Supabase Point-In-Time Recovery (PITR) & daily WAL archiving.

Nightly snapshot backup executed at 01:00 UTC.

Zero-Downtime Rollback Procedure:

In case of critical regression post-deployment:

Bash
# Rollback Vercel to previous deployment instantly
vercel rollback [DEPLOYMENT_ID] --token=$VERCEL_TOKEN
In case of schema rollback requirement:

Bash
# Revert down to targeted migration checkpoint
npx prisma migrate resolve --rolled-back [MIGRATION_NAME]
5. Verification Command
To verify Docker build integrity, environment schema parsing, and migration readiness:

Bash
docker build -t planner-os:prod . && docker run --rm planner-os:prod node -e "require(