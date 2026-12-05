# Rencana build SETARA

SETARA membantu penyandang disabilitas menemukan lowongan kerja inklusif. Pengunjung mencari lowongan, membaca detail dan dukungan aksesibilitas, lalu melamar melalui tautan ke pengumuman asli. Pencari kerja yang masuk dapat menyimpan lowongan dan mengunggah berkas lamaran ke akunnya. Proyek ini untuk tugas kuliah nonkomersial. Target URL demo adalah `with-setara.vercel.app`, dengan `with-setara-id.vercel.app` sebagai pilihan jika alamat pertama sudah dipakai. Nama yang tampil di situs adalah `with.setara` dengan logo SETARA. [Dokumentasi domain Vercel](https://vercel.com/docs/domains/working-with-domains)

Kebutuhan produk ada di [PRD SETARA](../docs/PRD.md). Urutan pengerjaan dan kriteria selesai ada di [iterasi development](setara-development-iterations.md).

## Acuan dan keputusan produk

| Acuan | Isi yang relevan | Penerapan di SETARA |
| --- | --- | --- |
| [Kerjabilitas](https://kerjabilitas.com/) | Pencarian berdasarkan posisi atau perusahaan, filter lanjutan, daftar lowongan, dan direktori perusahaan. | Jadikan susunan informasi dan alur cari → saring → baca detail sebagai acuan utama. Direktori perusahaan punya halaman sendiri dengan lowongan terkait. [Pencarian lowongan](https://kerjabilitas.com/main_page/public_vacancy_search.php) · [Direktori perusahaan](https://kerjabilitas.com/main_page/public_list_user2.php) |
| [Julius versi lama](https://typical-gilmoreosaurus-f51.julius.site/?utm_source=shared_artifact#home) | Lowongan, kategori, filter, detail, akun, lowongan tersimpan, dan pengaturan aksesibilitas. Profil, CV, lamaran dan dashboard perusahaan tersedia dalam demo browser. | Ambil alur akun, detail lowongan, simpan lowongan, dan fokus aksesibilitas. Login dan data tersimpan berjalan melalui backend. |
| [Julius versi baru](https://comet-potassium-wyj.julius.site/?utm_source=shared_artifact&ref=Y6HGWN5JNC2S#lowongan) | Logo, foto, `with.setara`, alur Cara Kerja, bagian Perusahaan, dan satu tautan ke lowongan asli Karirhub. Tombol pencarian dan pendaftaran menuju pratinjau. | Gunakan arahan visual dari versi baru. Hubungkan pencarian ke database, buat halaman detail, dan teruskan pelamar ke pengumuman posisi yang spesifik. [Contoh pengumuman asli](https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan/customer-service-disabilitas-01a1ec80-0670-72b7-b23e-1ee4e7d2f1a7) |

Kedua prototipe mengangkat lowongan inklusif, memakai pencarian sebagai pintu masuk, dan menonjolkan informasi aksesibilitas. Versi lama adalah inspirasi utama dari sisi Julius. Menurut voice note, versi baru dicoba untuk menambahkan foto yang lebih spesifik dan informasi lowongan yang lebih rinci. Penerapannya di SETARA menggabungkan layar detail dari versi lama dengan foto dan sumber lowongan nyata dari versi baru. Desain dan copy SETARA mengikuti identitasnya sendiri.

### Kebutuhan yang dikonfirmasi dan asumsi untuk build

- **Berkas lamaran.** Pada 4 Desember 2026, Tata menjelaskan bahwa pencari kerja perlu bisa memasukkan berkas untuk melamar dan bahwa berkasnya harus benar-benar tersimpan. Untuk versi pertama, sediakan ruang pribadi **Berkas Lamaran** di akun. Pencari kerja bisa unggah, unduh, dan hapus berkas. PDF untuk CV atau dokumen pendukung adalah asumsi format awal.
- **Pendaftaran dan login.** Pencari kerja bisa mendaftar saat pertama masuk dengan Google, lalu mengakses simpanan dan berkas lintas perangkat. Akun cukup berisi email dan nama tampilan opsional. Pengunjung bisa mencari dan membuka tautan lamaran tanpa akun. Jalur demo memakai login Google agar tidak bergantung pada pengiriman email verifikasi dari Supabase. [Login Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Batas layanan email bawaan](https://supabase.com/docs/guides/auth/auth-smtp)
- **Unggahan oleh admin.** Tim SETARA mengelola perusahaan, lowongan, dan foto. Impor CSV lowongan tetap merupakan asumsi tambahan untuk admin.
- **Sumber lowongan.** Rilis rujukan memakai tautan per posisi dari portal pekerjaan atau situs perusahaan. Tim SETARA memeriksa isi sumber sebelum publikasi. Hubungan kemitraan hanya ditampilkan jika statusnya memang sudah dikonfirmasi.
- **Tujuan pengiriman lamaran.** Penerimaan lamaran oleh SETARA atau perusahaan mitra masih perlu dikonfirmasi. Untuk posisi eksternal, pelamar dapat mengunduh berkas dari akunnya dan melampirkannya lewat formulir di situs tujuan.

## Halaman dan alur

| Halaman | Perilaku |
| --- | --- |
| Beranda `/` | Logo dan foto asli, pencarian posisi atau perusahaan dan lokasi, lowongan terbaru, ringkasan Cara Kerja, serta akses ke direktori perusahaan. |
| Lowongan `/lowongan` | Pencarian kata kunci dan filter lokasi, kategori, jenis kerja, serta fasilitas aksesibilitas. Filter jenis disabilitas tersedia untuk data yang disebutkan sumber. Tampilkan hasil, jumlah, paginasi, dan cara mereset filter saat hasil kosong. Simpan filter di URL supaya pencarian bisa dibagikan. |
| Detail `/lowongan/[slug]` | Posisi, perusahaan, lokasi, jenis kerja, deskripsi, kualifikasi, dukungan aksesibilitas, tenggat, sumber, dan tombol **Lamar di situs sumber**. Sediakan tautan **Siapkan berkas** sebagai tindakan opsional yang menuju akun. Tampilkan gaji jika tercantum. Gunakan **Belum dikonfirmasi** jika informasi aksesibilitas belum tersedia. |
| Direktori `/perusahaan` dan `/perusahaan/[slug]` | Cari perusahaan berdasarkan nama, sektor, atau lokasi. Halaman perusahaan menunjukkan profil singkat dan lowongan aktif yang terhubung. |
| Akun `/masuk` dan `/tersimpan` | Daftar saat pertama masuk, keluar, dan buka ulang lowongan tersimpan dari perangkat berbeda. Tombol **Simpan** dari detail mengarahkan pengunjung untuk masuk dan kembali ke detail setelah autentikasi. |
| Berkas Lamaran `/berkas-lamaran` | Pencari kerja yang masuk dapat mengunggah, melihat daftar, mengunduh, dan menghapus berkasnya sendiri. Status **Tersimpan** mengonfirmasi bahwa unggahan berhasil. |
| Admin `/admin` | Kelola perusahaan, lowongan, sumber, dan foto. Unggah CSV dengan pratinjau dan pesan untuk baris yang gagal validasi. Publikasi, penutupan, dan pengarsipan bisa dilakukan setelah pemeriksaan data. |

## Desain dan aksesibilitas

- Gunakan `#0072B2` untuk aksi utama dan elemen header, `#E69F00` sebagai aksen dengan teks gelap, `#009E73` untuk status sukses, `#1B1F23` untuk teks, dan `#F5F7FA` sebagai warna latar. Padukan Lexend SemiBold atau Bold untuk judul dengan Atkinson Hyperlegible Regular atau Bold untuk isi. Gunakan bahasa Indonesia yang akrab dan sopan.
- Pasang logo SETARA dari `public/setara-logo.jpeg`. Gunakan versi transparan jika tim menyediakannya. Pilih foto asli dari folder yang dibagikan Tata untuk beranda dan bagian Cara Kerja, dengan alt text yang menjelaskan isi foto. [Folder foto BISDIG — SETARA](https://drive.google.com/drive/folders/16AvoOWIw85VCRNMXquUIMFSY65z9WQfK)
- Pastikan cari, filter, simpan, masuk, dan menuju sumber bisa dilakukan lewat keyboard. Pakai label formulir yang terlihat, fokus yang jelas, tautan lewati navigasi, ukuran teks yang bisa diperbesar, dan pesan status yang terbaca. Sampaikan status melalui teks dan warna. Periksa kontras sesuai WCAG 2.2 AA dan alur di layar HP. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Data dan hak akses

Gunakan Next.js dan TypeScript di Vercel. Supabase menyediakan Auth, PostgreSQL, dan penyimpanan file. Simpan query pencarian di URL dan data akun, lowongan, simpanan, serta metadata berkas di database. Terapkan hak akses di server dan Row Level Security. Publik membaca konten terbit, admin mengelola konten situs, dan pencari kerja mengakses simpanan serta berkas miliknya sendiri. Foto yang sudah dipilih untuk situs dapat diakses publik. Berkas lamaran tersimpan di bucket privat Supabase dengan kebijakan pemilik. [Integrasi Supabase dan Next.js](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs) · [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Hak akses Supabase Storage](https://supabase.com/docs/guides/storage/security/access-control)

| Data | Isi utama |
| --- | --- |
| Akun | ID Auth, nama tampilan opsional, peran admin yang ditetapkan oleh sistem. |
| Perusahaan | Nama, slug, sektor, lokasi, deskripsi opsional, situs resmi opsional, dan status kemitraan jika terverifikasi. |
| Lowongan | Perusahaan, judul, slug, lokasi, kategori, jenis kerja, deskripsi, persyaratan, gaji jika tersedia, fasilitas aksesibilitas, jenis disabilitas jika disebutkan sumber, nama dan URL sumber, tenggat jika tersedia, tanggal pemeriksaan, dan status. |
| Lowongan tersimpan | Pasangan akun dan lowongan yang unik, beserta waktu disimpan. |
| Berkas lamaran | ID pemilik, nama file yang ditampilkan, path objek privat, jenis, ukuran, dan waktu unggah. |
| Foto | Lokasi file, alt text, dan status penggunaan di situs. |

Lowongan baru masuk sebagai draf. Admin memeriksa apakah tautan membuka pengumuman posisi yang benar dan masih aktif sebelum menerbitkannya. Lowongan bisa ditutup atau diarsipkan. Lowongan yang melewati tenggat keluar dari hasil aktif. Gunakan zona waktu dari sumber, dengan WIB sebagai default untuk tenggat yang hanya mencantumkan tanggal. Halaman detail yang sudah terbit menampilkan status **Ditutup** menggantikan tombol lamaran ketika tenggat lewat atau admin menutup lowongan. Untuk sumber tanpa tenggat, admin meninjau status berdasarkan tanggal pemeriksaan terakhir.

## Kelompok pekerjaan

Rincian di bawah menjelaskan cakupan tiap kelompok pekerjaan. Dependensi dan urutan pelaksanaannya ada di dokumen iterasi development.

### Kerangka aplikasi dan identitas

- Siapkan Next.js, TypeScript, skrip pengembangan, lingkungan lokal, dan kerangka halaman dengan navigasi yang bisa diakses. Terapkan palet dan tipografi. Gunakan logo yang tersedia dan tempatkan foto saat aset disetujui.
- Verifikasi dengan `npm run dev` dan `npm run build`. Keluar dari tahap ini saat halaman dasar bisa dibuka di HP dan desktop.

### Database dan autentikasi

- Tambahkan migrasi untuk perusahaan, lowongan, simpanan, metadata berkas lamaran, dan foto. Hubungkan Supabase Auth dengan Google, atur sesi dan URL callback lokal serta produksi, dan berikan peran admin ke akun yang ditentukan. Simpan kredensial sensitif di lingkungan server. [URL redirect Supabase](https://supabase.com/docs/guides/auth/redirect-urls)
- Verifikasi bahwa publik bisa membaca konten terbit, pencari kerja hanya bisa mengakses simpanan dan berkasnya sendiri, dan akses admin ditolak bagi akun biasa termasuk lewat permintaan langsung.

### Pencarian, detail, dan direktori

- Bangun pencarian dan filter sesuai sumber yang tersedia, halaman detail dengan tautan ke pengumuman asli, dan direktori perusahaan. Tampilkan status kosong, sumber, dan bedakan lowongan aktif dari yang ditutup.
- Verifikasi bahwa pencarian yang dibagikan di URL memulihkan filter yang sama dan tombol **Lamar di situs sumber** membuka pengumuman untuk posisi yang ditampilkan. Uji tenggat dan fasilitas yang belum dikonfirmasi.

### Admin dan unggah data

- Buat formulir perusahaan, lowongan dan foto. Tambahkan template CSV, pratinjau, validasi tipe dan kolom, dan hasil per baris. Gunakan URL sumber yang sudah dinormalisasi sebagai salah satu kunci deteksi duplikat. Pengunggahan ulang tidak menggandakan lowongan, dan hasil impor masuk sebagai draf untuk ditinjau.
- Verifikasi bahwa satu file dengan baris valid dan salah menampilkan letak kesalahannya, data yang valid dapat disimpan, dan lowongan terlihat publik setelah diterbitkan. Uji unggah ulang dan penutupan lowongan.

### Akun pencari kerja, simpanan, dan berkas lamaran

- Bangun daftar, masuk, keluar, tombol simpan, dan halaman simpanan. Tambahkan halaman **Berkas Lamaran** dengan validasi tipe dan ukuran file, unggah, unduh, dan hapus. Tampilkan hasil unggah setelah file dan metadata tersimpan.
- Verifikasi dengan akun Google baru. Dari HP, simpan lowongan dan unggah PDF contoh. Masuk dengan akun yang sama dari browser lain dan unduh berkasnya. Uji akun kedua dan pengunjung tanpa login untuk memastikan data pribadi terlindungi.

### Uji alur dan deploy demo

- Masukkan beberapa lowongan asli yang masih aktif pada hari demo dan menampilkan jenis kerja atau lokasi yang bervariasi. Siapkan foto dan alt text, lalu periksa setiap tautan sumber. Uji dari keyboard dan HP, termasuk pesan kesalahan formulir serta status ketika data belum tersedia.
- Jalankan build produksi dan deploy ke project Vercel `with-setara`. Sinkronkan URL produksi dengan konfigurasi login. Ulangi pengujian akun Google baru di URL produksi dengan perangkat lain. Jalankan demo dari admin menerbitkan lowongan sampai pencari kerja menemukan pengumuman asli, mengunggah berkas, dan mengunduhnya di perangkat lain.

## Pengembangan jika SETARA juga menerima lamaran

Mulai dari perusahaan yang diberi akses oleh admin dan lowongan yang khusus menerima lamaran melalui SETARA. Tambahkan pengiriman lamaran dengan berkas pilihan pengguna, riwayat status untuk pelamar, dan panel perusahaan dengan akses hanya ke berkas yang disertakan pada lamaran untuk lowongannya. Uji lamaran sebagai pencari kerja dan pembaruan status sebagai perusahaan. Jalur ini bisa dibangun setelah demo rujukan.
