# WFH Attendance System

Sistem pencatatan kehadiran kerja dari rumah dengan aplikasi untuk karyawan dan HR, API berbasis NestJS, PostgreSQL, dan RabbitMQ.

## Komponen

| Komponen | Fungsi | URL lokal |
| --- | --- | --- |
| Employee Web | Aplikasi untuk karyawan | http://localhost:5173 |
| HR Web | Aplikasi untuk HR/admin | http://localhost:5174 |
| Employee Service | Login, profil, dan pengelolaan karyawan | http://localhost:3001 |
| Attendance Service | API kehadiran | http://localhost:3002 |
| Audit Worker | Pemrosesan audit dan notifikasi | http://localhost:3003 |
| PostgreSQL | Database aplikasi | localhost:5433 |
| RabbitMQ | Message broker | localhost:5672 |
| RabbitMQ Management | Dashboard RabbitMQ | http://localhost:15672 |

## Menjalankan dengan Docker Compose

Prasyarat: Docker Desktop dengan Docker Compose.

Dari direktori root project:

```powershell
docker compose up --build
```

Employee Service otomatis membuat Prisma Client, menjalankan migrasi, lalu mengisi data seed sebelum API mulai berjalan. Seed membuat akun admin dan lima akun karyawan, serta aman dijalankan ulang tanpa mereset akun yang sudah ada. Untuk konfigurasi Firebase dan kredensial notifikasi, lihat [panduan Docker Compose](docs/docker-compose.md).

Hentikan stack dengan:

```powershell
docker compose down
```

## Akun demo

Semua akun berikut dibuat oleh seed. Kata sandi berlaku untuk lingkungan development/demo saja.

| Role | Email | Kata sandi |
| --- | --- | --- |
| HR Admin | `admin@company.com` | `Admin123!` |
| Employee | `employee1@company.com` | `Employee123!` |
| Employee | `employee2@company.com` | `Employee123!` |
| Employee | `employee3@company.com` | `Employee123!` |
| Employee | `employee4@company.com` | `Employee123!` |
| Employee | `employee5@company.com` | `Employee123!` |

Endpoint login API:

```http
POST http://localhost:3001/auth/login
Content-Type: application/json

{
  "email": "employee1@company.com",
  "password": "Employee123!"
}
```

Jangan gunakan kredensial demo ini di production. Ganti kata sandi dan semua secret development sebelum deployment.

## Struktur repository

- `apps/employee-web` — aplikasi web karyawan.
- `apps/hr-web` — aplikasi web HR.
- `services/employee-service` — autentikasi dan data karyawan; dokumentasi tersedia di [README employee-service](services/employee-service/README.md).
- `services/attendance-service` — API kehadiran.
- `services/audit-worker` — pemrosesan audit dan notifikasi.
- `docs` — dokumentasi infrastruktur dan Docker Compose.
