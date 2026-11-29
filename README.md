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

Sebelum menjalankan Compose, siapkan konfigurasi Firebase berikut. Compose membaca konfigurasi HR Web dari `apps/hr-web/.env` dan Firebase Admin dari `services/audit-worker/.env`; kedua file lokal ini tidak di-commit.

### 1. Siapkan project Firebase

1. Buat atau pilih project di [Firebase Console](https://console.firebase.google.com/).
2. Buka **Project settings → General**, daftarkan aplikasi Web, lalu simpan konfigurasi Web yang diberikan.
3. Buka **Project settings → Cloud Messaging** dan siapkan Web Push certificate (VAPID key).
4. Di **Project settings → Service accounts**, buat private key Firebase Admin. File JSON yang diunduh hanya untuk menyalin tiga nilainya ke `.env`; aplikasi tidak membaca atau me-mount file JSON itu.

Gunakan project Firebase yang sama untuk HR Web dan Audit Worker.

### 2. Konfigurasi HR Web

Salin template dari root repository:

```powershell
Copy-Item apps/hr-web/.env.example apps/hr-web/.env
```

Isi file `apps/hr-web/.env` berdasarkan konfigurasi aplikasi Web Firebase:

| Variable | Nilai |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_FIREBASE_VAPID_KEY` | Web Push certificate public key |

### 3. Konfigurasi Firebase Admin

Salin template backend:

```powershell
Copy-Item services/audit-worker/.env.example services/audit-worker/.env
```

Isi `services/audit-worker/.env`:

```dotenv
FIREBASE_PROJECT_ID=project_id
FIREBASE_CLIENT_EMAIL=client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Ambil nilainya dari service-account key yang dibuat untuk project yang sama. Pertahankan tanda kutip dan representasikan baris baru private key dengan `\n`. Jangan commit file `.env` atau JSON service account. Hapus JSON setelah nilai yang diperlukan disalin. Template `.env.example` hanya berisi placeholder dan aman di-commit.

### 4. Jalankan aplikasi

Dari direktori root:

```powershell
docker compose up --build
```

Employee Service otomatis membuat Prisma Client, menjalankan migrasi, lalu mengisi data seed sebelum API mulai berjalan. Seed membuat akun admin dan lima akun karyawan, serta aman dijalankan ulang tanpa mereset akun yang sudah ada.

Buka HR Web di `http://localhost:5174`, izinkan notifikasi browser, lalu gunakan fitur yang memicu notifikasi untuk menguji FCM. Notifikasi browser memerlukan izin pengguna dan berjalan di localhost atau HTTPS.

Hentikan stack dengan `Ctrl+C` atau jalankan di terminal lain:

```powershell
docker compose down
```

Gunakan service-account key development hanya untuk pengujian. Jika key ter-commit atau terekspos, cabut di Google Cloud IAM dan buat key baru.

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
