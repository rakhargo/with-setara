# Deploy demo SETARA

## Siapkan proyek Vercel

1. Di akun Vercel Hobby, pilih **Add New → Project** dan import [rakhargo/with-setara](https://github.com/rakhargo/with-setara). Gunakan preset **Next.js**, root repo, dan branch produksi `main`. [Panduan import GitHub](https://vercel.com/docs/git/vercel-for-github)
2. Pilih nama proyek `with-setara`. Setelah Vercel mengalokasikan domain, cek **Settings → Domains**. Gunakan `with-setara.vercel.app` kalau tersedia, atau pilih nama yang masih memuat `with-setara`. [Domain Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
3. Di **Settings → Environment Variables**, isi ketiga variabel untuk **Production**. Setelah mengubah variabel, jalankan deploy dari `main` agar nilainya masuk ke deployment baru. [Variabel lingkungan Vercel](https://vercel.com/docs/environment-variables)

| Variabel | Nilai untuk demo |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase yang sudah menjalankan migrasi SETARA. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key dari proyek Supabase yang sama. |
| `SETARA_SITE_URL` | Origin HTTPS yang tampil di Vercel, misalnya `https://with-setara.vercel.app`. |

## Sambungkan login Google

Di Supabase buka **Authentication → URL Configuration**. Set **Site URL** ke origin demo dan tambahkan `https://DOMAIN-DEMO/auth/callback` di **Redirect URLs**. Pertahankan `http://localhost:3000/auth/callback` untuk development. Di Google Cloud, **Authorized redirect URI** tetap memakai callback yang ditampilkan halaman provider Google di Supabase. [Redirect Supabase](https://supabase.com/docs/guides/auth/redirect-urls) · [Provider Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

## Cek URL demo

- Tanpa login, cari lowongan melalui filter, buka detail, dan periksa tautan langsung ke pengumuman sumber. Pastikan kedua foto di Beranda termuat dan memiliki deskripsi.
- Masuk dengan akun Google yang baru bagi SETARA. Simpan lowongan dan unggah PDF contoh dari HP, lalu buka simpanan dan unduh PDF tersebut dengan akun yang sama dari laptop.
- Buka URL unduhan langsung dari akun kedua atau jendela tanpa login. Harapkan respons 404.
- Dari akun admin, uji publikasi satu lowongan yang sumbernya masih aktif. Periksa hasilnya kembali tanpa login.
