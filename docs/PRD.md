# PRD SETARA

## Tujuan

SETARA adalah portal lowongan kerja inklusif untuk tugas kuliah nonkomersial. Pencari kerja dapat menemukan posisi yang sesuai, membaca syarat dan fasilitas aksesibilitas, menyiapkan berkas lamaran, dan membuka pengumuman asli untuk melamar.

Kerjabilitas menjadi acuan alur pencarian, filter, dan direktori perusahaan. Prototipe Julius lama memberi contoh layar detail, akun, dan simpanan. Versi baru memberi arah visual dan contoh tautan langsung ke lowongan asli. [Kerjabilitas](https://kerjabilitas.com/main_page/public_vacancy_search.php) · [Julius lama](https://typical-gilmoreosaurus-f51.julius.site/?utm_source=shared_artifact#home) · [Julius baru](https://comet-potassium-wyj.julius.site/?utm_source=shared_artifact&ref=Y6HGWN5JNC2S#lowongan)

## Peran pengguna

| Peran | Kebutuhan |
| --- | --- |
| Pengunjung | Mencari lowongan, membuka detail dan profil perusahaan, lalu menuju situs sumber tanpa masuk. |
| Pencari kerja | Masuk dari perangkat masing-masing, menyimpan lowongan, dan mengakses berkas lamaran miliknya. |
| Admin SETARA | Mengelola perusahaan, lowongan, tautan sumber, foto, serta status publikasi. |

## Kebutuhan produk

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| PRD-01 | Beranda dan direktori | Beranda menampilkan logo SETARA dan foto asli yang disediakan tim. Pengunjung bisa masuk ke daftar lowongan dan direktori perusahaan. Halaman perusahaan menampilkan lowongan aktif terkait. |
| PRD-02 | Pencarian dan filter | Pengunjung bisa mencari berdasarkan posisi atau perusahaan dan menyaring berdasarkan lokasi, kategori, jenis kerja, dan informasi aksesibilitas yang tersedia. URL yang dibagikan memulihkan filter. Hasil kosong menyediakan tindakan untuk mereset filter. |
| PRD-03 | Detail dan rujukan | Detail menampilkan posisi, perusahaan, lokasi, syarat, fasilitas yang diketahui, tenggat jika tersedia, dan sumber. **Lamar di situs sumber** membuka pengumuman untuk posisi yang sama. Lowongan tutup keluar dari hasil aktif dan detailnya menampilkan status penutupan. |
| PRD-04 | Akun dan simpanan | Pencari kerja bisa masuk, menyimpan lowongan di satu perangkat, dan membukanya di perangkat lain. Simpanan hanya dapat dikelola oleh pemilik akun. |
| PRD-05 | Berkas lamaran | Pencari kerja dapat mengunggah, melihat daftar, mengunduh, dan menghapus berkas miliknya. File tersimpan setelah sesi berakhir dan dapat diunduh dari perangkat lain. Akun lain dan pengunjung tidak dapat membuka file tersebut. |
| PRD-06 | Pengelolaan konten | Admin dapat membuat draf, meninjau sumber, menerbitkan, menutup, dan mengarsipkan lowongan, serta mengelola perusahaan dan foto. Perubahan berasal dari backend dan terlihat sesuai status publikasi. |
| PRD-07 | Aksesibilitas dan identitas | Alur utama dapat digunakan dengan keyboard dan di layar HP. Formulir memiliki label, fokus terlihat, status disampaikan dengan teks, dan foto memiliki alt text. Tampilan menggunakan logo SETARA, bahasa Indonesia yang akrab dan sopan, Lexend, Atkinson Hyperlegible, serta palet `#0072B2`, `#E69F00`, `#009E73`, `#1B1F23`, dan `#F5F7FA`. |
| PRD-08 | Akses demo | Demo dapat dibuka dari perangkat lain. Target URL adalah `with-setara.vercel.app`, bergantung pada ketersediaan alamat. |

## Alur utama

1. Admin menambahkan lowongan, memeriksa detail dan tautan sumber, lalu menerbitkannya.
2. Pengunjung mencari dan menyaring lowongan, membaca detail, lalu membuka situs sumber.
3. Pencari kerja yang ingin menyiapkan berkas masuk ke SETARA, membuka **Berkas Lamaran**, dan mengunggah dokumen. Untuk lowongan eksternal, pemilik mengunduh dokumen dari SETARA dan melampirkannya melalui formulir di situs sumber.

## Asumsi dan keputusan yang terbuka

- Login Google dan PDF sebagai format unggahan awal adalah asumsi implementasi.
- Impor CSV lowongan direncanakan sebagai tambahan untuk admin. Berkas lamaran milik pencari kerja adalah kebutuhan yang sudah dikonfirmasi.
- Penerimaan lamaran langsung oleh SETARA atau perusahaan mitra masih perlu dikonfirmasi. Keputusan ini menentukan kebutuhan pengiriman berkas ke perusahaan, panel pelamar, dan status lamaran.

## Skenario penerimaan demo

Admin menerbitkan satu lowongan asli dari panel. Pengunjung menemukannya melalui filter dan membuka pengumuman yang sesuai. Dari HP, pencari kerja masuk, menyimpan lowongan, dan mengunggah PDF contoh. Dari laptop, akun yang sama membuka simpanan dan mengunduh file tadi. Akun kedua tidak dapat mengakses dokumen tersebut. Foto asli tampil di Beranda dan Cara Kerja, dan alur dapat dijalankan lewat URL produksi.

Rincian halaman dan data ada di [rencana build](../plans/setara-build.md). Urutan eksekusi dan pemeriksaan tiap tahap ada di [iterasi development](../plans/setara-development-iterations.md).
