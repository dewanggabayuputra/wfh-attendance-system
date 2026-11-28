# Run the full project with Docker Compose

Start the development stack from the repository root:

```powershell
docker compose up --build
```

Compose starts PostgreSQL, RabbitMQ, all three Nest services, and both Vite apps. The Nest containers generate their Prisma clients and apply pending migrations before starting in watch mode. Employee Service also runs its idempotent Prisma seed after migrations, creating the development HR Admin and five Employee accounts. Existing accounts are not overwritten. Source files are bind-mounted for development.

The audit worker needs a Firebase service-account JSON file to send push notifications. By default, Compose mounts `wfh-attendance-system-197d9-firebase-adminsdk-fbsvc-8a62575aa6.json` from the repository root read-only. To use a different file, set `FIREBASE_SERVICE_ACCOUNT_FILE` to its host path before starting Compose; keep service-account files out of source control. The credential is mounted at runtime and excluded from the Docker build context.

Open the apps at:

- Employee web: http://localhost:5173
- HR web: http://localhost:5174

The APIs are available on ports 3001 (employee), 3002 (attendance), and 3003 (audit). PostgreSQL is published on port 5433; RabbitMQ and its management UI use ports 5672 and 15672.

Stop the stack with:

```powershell
docker compose down
```
