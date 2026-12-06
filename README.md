# SETARA

Portal lowongan kerja inklusif. Aplikasi memakai Next.js App Router, TypeScript, dan npm.

## Development lokal

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Halaman publik bisa dibuka selama konfigurasi Supabase disiapkan.

```sh
npm run lint
npm run typecheck
npm run build
```

## Database dan login

1. Buat proyek development Supabase. Catat project ref dari alamat dashboard `https://supabase.com/dashboard/project/PROJECT_REF`. Supabase CLI terpasang sebagai dev dependency dan konfigurasi sudah ada di `supabase/config.jsonc`. Dari folder proyek, jalankan `npx supabase login`, `npx supabase link PROJECT_REF`, `npx supabase db push --remote --dry-run`, lalu `npx supabase db push --remote`. Langkah ini menerapkan migrasi ke proyek hosted yang dipilih.
2. Salin `.env.example` ke `.env.local`. Isi URL Supabase dan publishable key. `SETARA_SITE_URL` harus sama dengan origin yang dibuka di browser, misalnya `http://localhost:3000`. Gunakan HTTPS untuk situs yang dihosting.
3. Aktifkan provider Google di Supabase. Salin **Callback URL** dari halaman provider Supabase ke **Authorized redirect URIs** pada OAuth client Web application di Google Cloud. Gunakan `http://localhost:3000` sebagai origin lokal. Di **Authentication → URL Configuration** pada Supabase, gunakan `http://localhost:3000` sebagai Site URL dan tambahkan `http://localhost:3000/auth/callback` ke Redirect URLs. Tambahkan callback produksi setelah domain ditentukan. Simpan Google client secret di dashboard Supabase. [Login Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [URL redirect](https://supabase.com/docs/guides/auth/redirect-urls)
4. Jalankan ulang Next.js dan uji masuk dari `/masuk` dengan akun development. Setelah akun admin pertama masuk, tambahkan UUID pengguna Auth yang ditunjuk ke `private.admin_members` melalui SQL Editor yang berwenang.

```sql
insert into private.admin_members (user_id) values ('UUID_PENGGUNA_AUTH');
```

Berkas lamaran disimpan di bucket privat `application-documents` di bawah direktori `<user-id>/`. Kebijakan awal mendukung PDF sampai 6 MiB. Foto situs disimpan di `site-photos` dan hanya foto dengan metadata terbit yang tersedia untuk publik. Perubahan skema yang sudah diterapkan dikoreksi dengan migrasi baru agar riwayatnya tetap bisa diulang.

## Publikasi lowongan

Masuk dengan akun admin, lalu buka **Panel admin** dari halaman akun. Tambahkan perusahaan dan pilih **Tampilkan di direktori perusahaan**. Buat draf lowongan, isi tautan pengumuman posisi, lalu buka **Periksa sumber** sebelum mengonfirmasi dan menerbitkan. Uji hasilnya di browser tanpa login melalui halaman **Lowongan**. Lowongan yang ditutup atau melewati tenggat masih memiliki detail dengan status **Ditutup**. Arsip tersedia dari panel admin.

## Pengelolaan konten admin

Buka **Impor CSV**, unduh template, dan isi nama atau slug perusahaan yang sudah terdaftar. Pratinjau menampilkan baris valid, baris yang perlu diperbaiki, dan tautan duplikat. Saat dikonfirmasi, baris valid masuk sebagai draf di bagian **Lowongan** untuk diperiksa dan diterbitkan.

Di **Foto situs**, unggah JPG, PNG, atau WebP hingga 3 MiB, tulis deskripsi foto, lalu pilih area **Beranda** atau **Cara kerja**. Periksa draf sebelum menayangkannya. Hanya satu foto unggahan yang tayang per area. Jika belum ada foto unggahan yang tayang, area itu memakai foto bawaan.

## Akun dan berkas lamaran

Masuk dengan Google untuk menyimpan lowongan aktif dan membuka daftar **Lowongan tersimpan** dari halaman akun. Di **Berkas lamaran**, unggah PDF hingga 6 MiB, lalu unduh atau hapus berkas dari akun pemiliknya. Gunakan akun yang sama untuk mengakses simpanan dari perangkat lain. Untuk melamar, unduh PDF dan lampirkan di formulir situs sumber.

Lihat [PRD](docs/PRD.md), [iterasi development](plans/setara-development-iterations.md), dan [panduan deploy demo](docs/DEPLOY.md).
