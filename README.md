# Mr.Montir

Prototipe mobile interaktif dengan dua peran, dibangun dengan React, Vite, dan TypeScript. Acuan aplikasi adalah [file Mr.Montir di Figma](https://www.figma.com/design/emc0qXiySCpAe7WcCrTOWA/Mr.Montir---Arkavidia--Copy-). Aset tersimpan lokal. Tidak ada kunci API, basis data, login nyata, ataupun transaksi uang.

## Menjalankan

Gunakan Node.js 22.12 atau yang lebih baru dan npm. Jalankan `npm ci` lalu `npm run dev`. Jalankan `npm test` untuk memeriksa aset dan koneksi. Perintah `npm run build` memeriksa TypeScript dan menghasilkan situs statis di `dist`. Jalankan `npm run preview` untuk mencobanya.

## Mencoba

- Buka halaman utama lalu ketuk layar hijau atau tombol **Putar** di HP. Sesuai pemicu di Figma, satu ketukan memulai 14 transisi dari A1.01 ke A1.15. Ketuk **Mulai** untuk masuk ke A2. Tautan [langsung ke tombol Mulai](https://mrmontir-demo.netlify.app/#A1.15) melewati animasi.
- **Putar intro** memutar ulang animasi. **Ulang dari awal** mengembalikan demo ke A1.01. Jika perangkat meminta pengurangan gerak, ketukan di A1.01 langsung menuju A1.15.
- Pilih peran di bagian atas untuk membuka beranda pemilik motor atau papan antrean bengkel. Di HP, ketuk ikon menu di kiri bawah untuk memilih skenario. Ketuk nama layar di tengah bilah bawah untuk melihat langkah demo.
- Di **Semua layar**, pilih salah satu dari 11 alur utama atau 6 alur fitur atau buka ikon peta di samping judul untuk membaca diagram asli. Cari nama layar atau kode seperti B1, F3, D3c, dan D1f. Tautan langsung menggunakan kode sesudah tanda pagar.
- Tekan H untuk menandai area interaktif, D untuk daftar layar, R untuk mengulang, F untuk fokus, panah kiri untuk kembali, dan Esc untuk menutup panel.

## Cakupan dan batasan

Versi 20 Desember 2026 memuat 251 frame aktif dari tab Hi-Fi Pemilik Motor dan Hi-Fi Pemilik Bengkel, termasuk 15 tahap animasi. Ada 1.447 area interaktif dan pemicu waktu, 90 varian komponen, serta 17 diagram. Perubahan berikutnya di Figma perlu disinkronkan kembali.

Tampilan layar dan varian memakai ekspor asli dalam WebP lossless. Pemutar menyesuaikan koordinat area sentuh dengan ukuran ponsel. Animasi pembuka memakai Web Animations API untuk menggerakkan lapisan asli. Durasi dan jeda mengikuti data interaksi Figma. Kurva pegas disimulasikan di browser. Perenderan teks dan tepi vektor bisa sedikit berbeda. Di luar splash, perpindahan antarhalaman memakai transisi gambar.

Daftar langkah di luar aplikasi berfungsi sebagai pintasan. Tombol aplikasi mengikuti tujuan yang diberikan Figma. Sebagian kontrol hanya mengubah variabel atau tampilan contoh. Peta dan email bisa membuka aplikasi eksternal. Pemilih peran di wadah demo membuka mode pemilik motor atau bengkel. Status servis berganti setelah 4 detik. Simulasi pembayaran otomatis berlangsung 5 detik sesuai tujuan transaksi. Pilihan metode, pilihan dompet digital, pembayaran tunai, dan QRIS gagal menunggu tindakan pengguna.

## Jalur yang bisa diuji

- Ketuk kolom nomor dua kali di A6 untuk memperbaiki nomor, lalu kirim kode. Ketuk kolom OTP di A7 dan A7b untuk melihat kode yang cocok.
- Ketuk plat di A8, lalu ketuk lagi pada A8g untuk melihat B 4521 KXY dan lanjut ke izin kamera.
- Di B10, ketuk angka atau tombol Ketik manual. B10a, B10a2 dan B10a3 adalah kode khusus jalur Beranda agar tidak bertabrakan dengan kode A9a di Figma. Simpan untuk kembali ke B1.
- Pilih input manual dari A9. Di A9a, ketuk kolom angka. Setelah 800 milidetik, A9a2 beralih ke A9a3.
- Buka C8b dan pilih perpanjangan sebelum sesi habis, atau tunggu hingga C8c untuk mencoba perpanjangan setelah sesi berakhir.
- Di F1, ketuk alamat sampai data benar, lalu lanjutkan ke pin lokasi. Buka G3d untuk mencoba pengisian alasan estimasi tinggi.
- Dari E3g, pindah ke F3. G7g membawa pengguna kembali ke B1.

## Struktur

- `src/screens.json` menyimpan nama layar, ID ekspor, posisi area sentuh, navigasi dan timer.
- `src/variants.json` menyimpan varian komponen beserta pemicunya.
- `src/Player.tsx` mengatur pemutar, gulir, perubahan komponen dan area sentuh.
- `src/model.ts` berisi indeks skenario dan langkah di luar layar aplikasi.
- `src/Splash.tsx` dan `src/splashShapes.ts` membangun ulang splash dari 15 frame A1 Splash. Aset vektor, tulisan dan tombol ada di `public/splash`.
- `src/main.tsx` dan `src/style.css` membentuk wadah demo.
- `public/screens` berisi aset aplikasi dan diagram asli.
- `netlify.toml` berisi konfigurasi build produksi dan header. Folder `.netlify` dikecualikan dari Git.

Situs produksi tersedia di [Netlify](https://mrmontir-demo.netlify.app/). Konfigurasi build ada di repositori publik ini.
