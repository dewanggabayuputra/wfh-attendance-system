FROM node:26-bookworm-slim AS base

WORKDIR /workspace

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

RUN npm install --global pnpm@12.23.0

COPY . .

RUN DATABASE_URL=postgresql://wfh_user:wfh_password@postgres:5432/attendance_service_db?schema=public pnpm install --frozen-lockfile

ENV NODE_ENV=development

FROM base AS employee-service
CMD ["sh", "-c", "pnpm --dir services/employee-service exec prisma generate && pnpm --dir services/employee-service exec prisma migrate deploy && pnpm --dir services/employee-service exec prisma db seed && pnpm --filter employee-service start:dev"]

FROM base AS attendance-service
CMD ["sh", "-c", "pnpm --dir services/attendance-service exec prisma generate && pnpm --dir services/attendance-service exec prisma migrate deploy && pnpm --filter attendance-service start:dev"]

FROM base AS audit-worker
CMD ["sh", "-c", "pnpm --dir services/audit-worker exec prisma generate && pnpm --dir services/audit-worker exec prisma migrate deploy && pnpm --filter audit-worker start:dev"]

FROM base AS employee-web
CMD ["pnpm", "--dir", "apps/employee-web", "exec", "vite", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]

FROM base AS hr-web
CMD ["pnpm", "--dir", "apps/hr-web", "exec", "vite", "--host", "0.0.0.0", "--port", "5174", "--strictPort"]
