# Iterasi development SETARA

Rilis demo harus membuktikan alur dari admin menerbitkan lowongan asli sampai pengunjung menemukannya dan membuka pengumuman posisi yang benar. Akun pencari kerja juga harus bisa menyimpan lowongan serta mengunggah dan mengunduh kembali berkas lamaran lintas perangkat. Kriteria produk ada di [PRD SETARA](../docs/PRD.md), dan rincian halaman ada di [rencana build](setara-build.md).

## Urutan dan hasil tiap iterasi

| Iterasi | Hasil yang bisa ditunjukkan | Dependensi |
| --- | --- | --- |
| 1. Kerangka dan identitas | Beranda SETARA tampil di HP dan desktop | Aset logo yang tersedia |
| 2. Database dan hak akses | Aplikasi terhubung ke database, akun biasa dan admin memiliki hak berbeda | 1 |
| 3. Satu lowongan dari admin ke publik | Admin terbitkan lowongan asli, pengunjung buka detail dan tautan sumber | 2 |
| 4. Pencarian dan direktori | Hasil dari database bisa disaring, dibagikan, dan dibuka dari halaman perusahaan | 3 |
| 5. Akun, simpanan, dan berkas lamaran | Pencari kerja menyimpan lowongan, mengunggah berkas, dan membukanya dari perangkat lain | 2 dan 3 |
| 6. Foto dan impor admin | Tim mengelola foto situs dan meninjau CSV lowongan sebagai draf | 2 dan 3 |
| 7. Demo produksi | Semua alur utama berfungsi lewat satu URL Vercel | 4, 5 dan 6 |

Setelah iterasi 3, pencarian, fitur akun, dan pengelolaan konten bisa berjalan paralel dengan struktur lowongan dan aturan publikasi yang sama. Mulai dari satu lowongan agar masalah data, izin, atau tautan sumber terlihat sebelum katalog diperluas.

## Iterasi 1 · Kerangka dan identitas

**Pengerjaan.** Siapkan Next.js dan TypeScript di workspace, lockfile npm, `.env.example` berisi nama variabel, dan skrip `dev`, `lint`, `typecheck`, serta `build`. Buat layout responsif berbahasa Indonesia, navigasi Beranda, Lowongan, Perusahaan dan Masuk, serta kerangka untuk ringkasan Cara Kerja. Terapkan logo SETARA, palet, Lexend, dan Atkinson Hyperlegible sesuai rencana build. Siapkan tempat untuk foto yang akan disediakan tim.

**Selesai ketika.** `npm run dev` dan pemeriksaan build berjalan. Logo dan navigasi terbaca di HP dan desktop. Alur Tab menampilkan fokus dan tautan untuk melewati navigasi membawa pengguna ke konten utama. Beranda dapat dibuka tanpa konfigurasi backend pada iterasi ini.

## Iterasi 2 · Database dan hak akses

**Pengerjaan.** Buat migrasi Supabase untuk perusahaan, lowongan, simpanan, metadata berkas lamaran, dan metadata foto. Tetapkan slug dan relasi yang diperlukan. Simpan aturan status terbit, tutup, dan arsip, termasuk tenggat jika sumber menyediakannya. Hubungkan autentikasi Google dan sesi server di lingkungan development. Konfigurasikan penetapan peran admin melalui proses yang dikendalikan tim. Siapkan bucket privat untuk berkas lamaran dengan kebijakan akses pemilik, serta penyimpanan foto situs dengan hak tulis admin. Gunakan data uji yang diberi label di lingkungan development.

**Selesai ketika.** Migrasi bisa dijalankan pada database kosong. Akun uji dapat masuk. Pengunjung hanya melihat konten yang diizinkan untuk publik. Akun biasa hanya mengakses simpanan dan berkasnya sendiri serta ditolak saat mengirim permintaan langsung ke operasi admin. Peran admin hanya memberi hak pengelolaan konten situs. Kredensial tetap berada di konfigurasi lingkungan sesuai jenis kuncinya.

## Iterasi 3 · Satu lowongan dari admin ke publik

**Pengerjaan.** Buat formulir admin untuk menambah dan mengedit perusahaan serta lowongan. Mulai dari draf, tinjau isi dan alamat sumber, lalu terbitkan. Sediakan tindakan untuk menutup dan mengarsipkan lowongan. Hubungkan beranda, daftar publik, dan `/lowongan/[slug]` ke database. Gunakan satu pengumuman aktual yang masih menerima pelamar saat iterasi diuji. Tampilkan posisi, syarat, lokasi, tenggat jika tersedia, catatan aksesibilitas, dan tombol **Lamar di situs sumber**.

**Selesai ketika.** Admin memasukkan sebuah lowongan yang awalnya hanya terlihat di panel admin. Setelah diterbitkan, pengunjung di browser terpisah melihatnya di daftar dan bisa menuju pengumuman untuk posisi yang sama. Saat lowongan ditutup atau melewati tenggat di zona waktu yang berlaku, lowongan keluar dari daftar aktif dan detail menampilkan **Ditutup** di tempat tombol lamaran. Admin bisa menemukan kembali lowongan yang diarsipkan di panelnya. Detail menampilkan **Belum dikonfirmasi** jika sumber belum menyebut fasilitas aksesibilitas.

## Iterasi 4 · Pencarian dan direktori

**Pengerjaan.** Ikuti pola Kerjabilitas untuk pencarian posisi atau perusahaan, filter lanjutan, dan direktori. Tambahkan filter lokasi, kategori, jenis kerja, dan fasilitas aksesibilitas. Gunakan filter jenis disabilitas untuk informasi yang secara eksplisit disebutkan sumber. Simpan filter dan halaman di URL. Bangun direktori yang dapat dicari berdasarkan nama, sektor, atau lokasi, beserta halaman perusahaan dan lowongan terkait.

**Selesai ketika.** Pencarian berfungsi dari beranda dan halaman Lowongan. Kombinasi filter menampilkan data yang sesuai, URL yang dibagikan mengembalikan hasil dan filter yang sama, dan pengguna bisa mereset hasil kosong. Uji paginasi setelah perubahan filter dan alur menuju detail dari halaman perusahaan. Validasi pencarian dan filter di HP serta dengan keyboard.

## Iterasi 5 · Akun, simpanan, dan berkas lamaran

**Pengerjaan.** Sambungkan login Google, keluar, tombol Simpan, dan `/tersimpan`. Kembalikan pengguna ke halaman yang dituju setelah login. Sediakan aksi untuk menghapus simpanan dan tampilkan status jika lowongan ditutup. Tambahkan `/berkas-lamaran` dengan daftar berkas serta aksi unggah, unduh, dan hapus. Gunakan PDF untuk format awal dan tampilkan batas ukuran sebelum pengguna memilih file. Validasi jenis serta ukuran dan tampilkan status berhasil setelah file dan metadata tersimpan. Tautkan **Siapkan berkas** dari detail lowongan. Pemilik dapat mengunduh berkas untuk dipakai di formulir situs tujuan.

**Selesai ketika.** Akun baru dapat menyimpan lowongan dan mengunggah PDF contoh dari HP, lalu membuka simpanan dan mengunduh file yang sama dari laptop. Uji hapus, unggahan gagal, dan file di luar batas format atau ukuran. Akun kedua dan pengunjung tanpa login tidak bisa membuka file pemilik, termasuk melalui permintaan langsung. Pengunjung bisa mencari dan membuka tautan lamaran tanpa masuk. Status simpan dan unggah dapat dibaca pembaca layar.

## Iterasi 6 · Foto dan impor admin

**Pengerjaan.** Sediakan template CSV dengan contoh kolom seperti posisi, perusahaan, lokasi, URL sumber, tenggat, dan fasilitas aksesibilitas. Tambahkan pratinjau, validasi di server, dan hasil per baris. Masukkan baris valid sebagai draf, jelaskan baris yang perlu diperbaiki, dan terapkan aturan unik untuk URL sumber yang dinormalisasi di database supaya pengiriman ulang tidak membuat duplikat. Gunakan pemeriksaan dan publikasi yang sama untuk lowongan manual dan hasil impor. Hubungkan unggahan foto ke Supabase Storage dengan akses tulis admin dan tampilkan foto yang disetujui beserta alt text pada halaman publik.

**Selesai ketika.** Admin mengunggah file berisi baris valid, baris salah, dan duplikat. Baris valid dapat ditinjau dan diterbitkan, baris salah memiliki pesan yang menunjukkan bagian yang perlu diperbaiki, dan impor ulang tidak membuat salinan. Admin bisa memasang foto yang dipilih dari folder Tata, mengisi alt text, dan mengatur penayangannya. [Folder foto BISDIG — SETARA](https://drive.google.com/drive/folders/16AvoOWIw85VCRNMXquUIMFSY65z9WQfK)

## Iterasi 7 · Pengujian terpadu dan deploy

**Pengerjaan.** Perbarui daftar dengan beberapa lowongan asli yang aktif menjelang demo, dengan variasi lokasi dan jenis kerja untuk menguji filter. Cek tujuan setiap tombol lamaran. Pasang foto asli dari tim yang telah disetujui di Beranda dan Cara Kerja, lalu lengkapi alt text. Jalankan `npm ci`, `npm run lint`, `npm run typecheck`, dan `npm run build` dari sumber yang akan di-deploy. Uji navigasi keyboard, zoom, label dan pesan status, kontras, alur perangkat seluler, serta pemisahan akses publik, pencari kerja, dan admin. Deploy ke proyek Vercel Hobby `with-setara`, cek URL final dan konfigurasi callback autentikasi, lalu gunakan akun Google yang baru bagi SETARA untuk uji produksi.

**Selesai ketika.** URL produksi bisa dibuka dari perangkat lain. Admin menerbitkan satu lowongan, pengunjung menemukannya lewat filter dan membuka sumber asli, lalu pencari kerja menyimpan lowongan dan mengunggah PDF contoh di HP. Dari laptop, pencari kerja melihat simpanannya dan mengunduh PDF yang sama. Foto asli dari folder tim tampil di Beranda dan Cara Kerja dengan alt text. Catat URL produksi, hasil uji, dan pekerjaan yang masih tertunda di memory.

## Iterasi lanjutan · Lamaran di SETARA

Jika tugas juga meminta SETARA menerima lamaran, mulai dari satu perusahaan mitra yang punya akses dan satu posisi yang menerima lamaran di SETARA. Pelamar memilih berkas yang ingin disertakan dari **Berkas Lamaran**. Tambahkan pengiriman, akses perusahaan hanya ke berkas yang disertakan pada lamaran untuk posisinya, dan status yang bisa dilihat pemilik lamaran. Uji alurnya dengan satu pelamar dan satu perusahaan. Lowongan eksternal memakai pengumuman asal.
