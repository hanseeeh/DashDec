# DashDec

Dashboard pencatatan akun — Next.js 16, Tailwind v4, Neon Postgres.

## Role

| Fitur | SuperAdmin | Admin |
|---|---|---|
| Lihat dashboard & data | ✅ | ✅ |
| Tambah akun | ✅ | Kalau diizinkan SuperAdmin |
| Centang status | ✅ | ✅ |
| Edit akun | ✅ | ❌ |
| Hapus akun | ✅ | Kalau diizinkan SuperAdmin |
| Kelola user & akses | ✅ | ❌ |

## Konek ke Neon

1. Login ke [console.neon.tech](https://console.neon.tech) → **New Project** → pilih region terdekat (Singapore).
2. Di dashboard project, klik **Connect** → pastikan **Connection pooling** aktif → copy connection string.
3. Copy `.env.example` jadi `.env.local`, lalu isi:
   - `DATABASE_URL` = connection string tadi
   - `AUTH_SECRET` = hasil `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `SEED_USERNAME` / `SEED_PASSWORD` = akun SuperAdmin pertama
4. Bikin tabel + akun SuperAdmin:
   ```
   npm run db:setup
   ```
5. Jalankan:
   ```
   npm run dev
   ```
   Buka http://localhost:3000, login pakai akun SuperAdmin.

## Deploy ke Vercel

1. Push repo ke GitHub → import di [vercel.com/new](https://vercel.com/new).
2. Di **Environment Variables**, isi `DATABASE_URL` dan `AUTH_SECRET` (SEED_* gak perlu).
3. Deploy. Setup DB cukup sekali dari lokal (langkah 4 di atas), karena DB-nya sama.
