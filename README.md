# Mr.Montir

Prototipe mobile interaktif dengan dua peran, dibangun dengan React, Vite, dan TypeScript. Acuan aplikasi adalah [file Mr.Montir di Figma](https://www.figma.com/design/emc0qXiySCpAe7WcCrTOWA/Mr.Montir---Arkavidia--Copy-). Aset tersimpan lokal. Tidak ada kunci API, basis data, login nyata, ataupun transaksi uang.

## Menjalankan

Gunakan Node.js 22.12 atau yang lebih baru dan npm. Jalankan `npm ci` lalu `npm run dev`. Jalankan `npm test` untuk memeriksa aset dan koneksi. Perintah `npm run build` memeriksa TypeScript dan menghasilkan situs statis di `dist`. Jalankan `npm run preview` untuk mencobanya.

## Mencoba

- Halaman utama menampilkan posisi akhir splash dengan tombol **Mulai**. Gunakan **Putar intro** atau **Ulang dari awal**, lalu ketuk layar, untuk memutar animasi splash. Splash berupa layer hidup (bukan gambar) dengan 14 transisi yang durasi, jeda, dan easing-nya diambil dari interaksi Smart Animate di Figma. Tautan `/#A1.01` langsung menuju frame pertama.
- Pilih peran di bagian atas untuk membuka beranda pemilik motor atau papan antrean bengkel. Di HP, ketuk ikon menu di kiri bawah untuk memilih skenario. Ketuk nama layar di tengah bilah bawah untuk melihat langkah demo.
- Di **Semua layar**, pilih salah satu dari sembilan alur atau buka ikon peta di samping judul untuk membaca diagram asli. Cari nama layar atau kode seperti B1, F3, D3c, dan S1.2. Tautan langsung menggunakan kode sesudah tanda pagar.
- Tekan H untuk menandai area interaktif, D untuk daftar layar, R untuk mengulang, F untuk fokus, panah kiri untuk kembali, dan Esc untuk menutup panel.

## Cakupan dan batasan

Ekspor 19 Desember 2026 mencakup 253 frame termasuk tahap animasi, kondisi khusus, dan layar arsip yang dirujuk, 90 aset varian dan sembilan diagram. Perubahan di Figma setelah ekspor perlu diambil secara terpisah.

Tampilan menggunakan aset yang diekspor dari frame Figma, dikemas dalam WebP lossless. Pemutar memetakan koordinat aksi ke layar yang skalanya responsif. Efek transisi menggunakan CSS, sehingga hasil Smart Animate dapat berbeda. Beberapa komponen memakai lapisan HTML saat berubah status. Alur yang hanya mengubah variabel dapat tidak memperlihatkan perubahan. Bidang isian dan izin mengikuti status contoh di Figma. Tidak ada data pribadi yang perlu dimasukkan.

Navigasi skenario berada di luar aplikasi. Daftar langkah berfungsi sebagai pintasan ke layar acuan, termasuk bila dua layar tidak memiliki koneksi langsung. Tombol tanpa tujuan tidak diberi tujuan baru. Tautan antarhalaman Figma diterjemahkan ke ID tujuan yang sama di dalam pemutar, termasuk tujuan arsip. Aksi ke peta dan email dapat membuka aplikasi eksternal. Pada A5, memilih bengkel hanya mengubah pilihan visual sesuai komponen asal. Gunakan pemilih peran atas untuk membuka mode bengkel. Beberapa timer sumber bernilai 4.000 atau 5.000 detik dan dibiarkan seperti aslinya.

## Struktur

- `src/screens.json` menyimpan nama layar, ID ekspor, posisi area sentuh, navigasi dan timer.
- `src/variants.json` menyimpan varian komponen beserta pemicunya.
- `src/Player.tsx` mengatur pemutar, gulir, perubahan komponen dan area sentuh.
- `src/model.ts` berisi indeks skenario dan langkah di luar layar aplikasi.
- `src/Splash.tsx` dan `src/splashShapes.ts` membangun ulang splash dari 15 frame A1 Splash. Aset vektornya ada di `public/splash`.
- `src/main.tsx` dan `src/style.css` membentuk wadah demo.
- `public/screens` berisi aset aplikasi dan diagram asli.
- `netlify.toml` berisi konfigurasi build produksi dan header. Folder `.netlify` dikecualikan dari Git.

Untuk continuous deployment, hubungkan proyek Netlify ke repositori privat ini dan pilih branch `main`. Konfigurasi build sudah tersedia di repositori.
