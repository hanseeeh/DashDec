# DashDec

DashDec adalah dashboard web untuk mencatat dan memantau data akun beserta status prosesnya. Setiap akun punya status bertahap (Create, Otw, Ready, Sudah Masukin), tipe, dan daftar fruit yang diambil dari stok, sehingga progres dan ketersediaan stok bisa dilihat dalam satu tempat.

## Fitur

- **Dashboard statistik**: ringkasan total akun, progres tiap status, sebaran per tipe dan per fruit, stok yang menipis, akun terbaru, aktivitas 7 hari terakhir, serta ringkasan tim dan hak akses.
- **Data Akun**: tabel CRUD dengan centang status langsung dari tabel, popup detail akun, pemilih fruit dari stok, pencarian, sort per kolom, dan pagination.
- **Stock Fruit**: kelola daftar fruit dan jumlah stoknya. Sisa stok dihitung otomatis dari pemakaian di Data Akun, dan fruit yang masih dipakai tidak bisa dihapus.
- **Kelola User**: tambah dan atur user, serta atur izin tambah atau hapus untuk Admin.
- **Profil**: ganti foto profil, nama, username, dan password.
- **Tampilan**: desain glass dan bento, mode gelap dan terang, background animasi yang warnanya bisa diatur, sidebar yang bisa diciutkan, dan tampilan kartu untuk layar HP.

## Hak Akses

| Fitur | SuperAdmin | Admin |
|---|---|---|
| Lihat dashboard dan data | ✅ | ✅ |
| Centang status akun | ✅ | ✅ |
| Tambah akun | ✅ | Jika diizinkan SuperAdmin |
| Edit akun dan stok | ✅ | ❌ |
| Hapus akun | ✅ | Jika diizinkan SuperAdmin |
| Kelola user dan akses | ✅ | ❌ |

Hak akses dibaca ulang dari database di setiap request, jadi perubahan izin dari SuperAdmin langsung berlaku tanpa perlu login ulang.

## Teknologi

- **Next.js 16** (App Router, Server Components, Server Actions)
- **React 19** dan **TypeScript**
- **Tailwind CSS v4**
- **Neon Postgres** melalui `@neondatabase/serverless`
- **Autentikasi** dengan JWT (`jose`) di cookie httpOnly dan password ter-hash (`bcryptjs`)
- **WebGL** untuk background animasi
- Deploy di **Vercel**

## Struktur

```
app/            Halaman, layout, dan server actions
  (dash)/       Halaman setelah login: dashboard, akun, stock, users, profil
  login/        Halaman masuk
  avatar/       Endpoint foto profil
components/     Komponen UI, layout, dan background
lib/            Auth, koneksi database, util, dan helper query
scripts/        Setup skema database dan reset password
```

## Konfigurasi

Aplikasi membutuhkan variabel lingkungan berikut (contoh ada di `.env.example`):

| Variabel | Kegunaan |
|---|---|
| `DATABASE_URL` | Connection string Neon Postgres |
| `AUTH_SECRET` | Kunci untuk menandatangani sesi login |
| `SEED_NAME`, `SEED_USERNAME`, `SEED_PASSWORD` | Akun SuperAdmin pertama saat setup database |

## Lisensi

Project pribadi milik Hans Thobie Sachio ([hanseeeh](https://github.com/hanseeeh)). Kode boleh dibaca dan dijadikan referensi belajar, tetapi tidak boleh disalin, didistribusikan ulang, atau dipakai sebagai produk sendiri secara utuh tanpa izin. Untuk penggunaan lebih lanjut, hubungi pemilik melalui GitHub. Detail ada di [LICENSE](LICENSE).
