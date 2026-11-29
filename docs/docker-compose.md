# Run the full project with Docker Compose

Start the development stack from the repository root:

```powershell
docker compose up --build
```

Compose starts PostgreSQL, RabbitMQ, all three Nest services, and both Vite apps. The Nest containers generate their Prisma clients and apply pending migrations before starting in watch mode. Employee Service also runs its idempotent Prisma seed after migrations, creating the development HR Admin and five Employee accounts. Existing accounts are not overwritten. Source files are bind-mounted for development.

Follow the root [README Firebase setup guide](../README.md#menjalankan-dengan-docker-compose) before starting Compose. The guide covers the HR Web Firebase config, Web Push VAPID key, and Firebase Admin service-account environment variables. Compose does not mount a service-account JSON file.

Open the apps at:

- Employee web: http://localhost:5173
- HR web: http://localhost:5174

The APIs are available on ports 3001 (employee), 3002 (attendance), and 3003 (audit). PostgreSQL is published on port 5433; RabbitMQ and its management UI use ports 5672 and 15672.

Stop the stack with:

```powershell
docker compose down
```
