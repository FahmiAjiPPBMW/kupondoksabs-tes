# PBM Penilaian Santri (frontend PWA)

Aplikasi penilaian santri Pondok Pesantren Baitul Makmur Wonosalam.
Frontend: folder ini (GitHub Pages, bisa dipasang sebagai PWA). Backend: `Code.gs` di Google Apps Script (berkas terpisah, jangan diunggah ke repo publik).

## Pasang
1. Pasang backend dulu dengan berkas `Code.gs` (langkah ada di bagian atas berkas itu) dan salin URL web app berakhiran `/exec`.
2. Buat repositori GitHub, unggah SELURUH isi folder ini (index.html, css, js, assets, manifest.webmanifest, service-worker.js) dengan struktur folder yang sama.
3. Buka `js/app.js`, ganti nilai `API_URL` di baris pertama dengan URL dari langkah 1. Commit.
4. Settings > Pages > Deploy from a branch > main > / (root) > Save. Tunggu 1 sampai 3 menit.
5. Buka alamat `https://namaakun.github.io/namarepo/`, login dengan admin dan password dari log pasangAwal, lalu segera ganti password.
6. Pasang sebagai aplikasi: Chrome > menu > Pasang aplikasi / Tambahkan ke layar utama (di iPhone: Safari > Bagikan > Tambah ke Layar Utama).

## Memperbarui frontend
Setelah mengunggah file baru, naikkan nama cache di `service-worker.js` (misalnya `pbm-v10` menjadi `pbm-v11`) dan angka `?v=` di `index.html` agar perangkat memuat versi terbaru.

Versi: 8.0
