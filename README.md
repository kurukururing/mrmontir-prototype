# Mr.Montir

Prototipe mobile interaktif dengan dua peran, dibangun dengan React, Vite, dan TypeScript. Acuan aplikasi adalah [file Mr.Montir di Figma](https://www.figma.com/design/gXDrOhh2uOr3ISJVcEtf55/Mr.Montir---Arkavidia). Aset tersimpan lokal. Tidak ada kunci API, basis data, login nyata, ataupun transaksi uang.

## Menjalankan

Gunakan Node.js 22.12 atau yang lebih baru dan npm. Jalankan `npm ci` lalu `npm run dev`. Jalankan `npm test` untuk memeriksa aset dan koneksi. Perintah `npm run build` memeriksa TypeScript dan menghasilkan situs statis di `dist`. Jalankan `npm run preview` untuk mencobanya.

## Mencoba

- Buka halaman utama lalu ketuk layar hijau atau tombol **Putar** di HP. Sesuai pemicu di Figma, satu ketukan memulai 14 transisi dari A1.01 ke A1.15. Ketuk **Mulai** untuk masuk ke A2. Tautan [langsung ke tombol Mulai](https://mrmontir-demo.netlify.app/#A1.15) melewati animasi.
- **Putar intro** memutar ulang animasi. **Ulang dari awal** mengembalikan demo ke A1.01. Jika perangkat meminta pengurangan gerak, ketukan di A1.01 langsung menuju A1.15.
- Pilih peran di bagian atas untuk membuka beranda pemilik motor atau papan antrean bengkel. Di HP, ketuk ikon menu di kiri bawah untuk memilih skenario. Ketuk nama layar di tengah bilah bawah untuk melihat langkah demo.
- Di **Semua layar**, pilih salah satu dari 11 alur utama atau 6 alur fitur atau buka ikon peta di samping judul untuk membaca diagram asli. Cari nama layar atau kode seperti B1, F3, D3c, dan D1f. Tautan langsung menggunakan kode sesudah tanda pagar.
- Tekan H untuk menandai area interaktif, D untuk daftar layar, R untuk mengulang, F untuk fokus, panah kiri untuk kembali, dan Esc untuk menutup panel.

## Cakupan dan batasan

Versi 20 Desember 2026 memuat 251 frame aktif dari tab Hi-Fi Pemilik Motor dan Hi-Fi Pemilik Bengkel, termasuk 15 tahap animasi. Ada 1.446 area interaktif dan pemicu waktu, 90 varian komponen, serta 17 diagram. Perubahan berikutnya di Figma perlu disinkronkan kembali.

React membentuk 236 layar dan 90 varian dari elemen HTML, CSS, dan jalur SVG. Animasi pembuka menyusun 15 tahap dari lapisan terpisah dengan Web Animations API. Motion mengatur transisi antarlayar. Foto dan ilustrasi memakai aset lokal. Perataan teks, kurva pegas, gradien, dan tepi vektor bisa berbeda dari Figma.

Kolom yang bisa diketik menggunakan memori lokal selama sesi. Memuat ulang atau mengulang dari awal menghapus isian. Gunakan data contoh. OTP dan login disimulasikan. Pilihan dropdown bersifat contoh dan tidak terhubung dengan katalog kendaraan.

Daftar langkah di luar aplikasi berfungsi sebagai pintasan. Tombol aplikasi mengikuti tujuan yang diberikan Figma. Sebagian kontrol hanya mengubah variabel atau tampilan contoh. Peta dan email bisa membuka aplikasi eksternal. Pemilih peran di wadah demo membuka mode pemilik motor atau bengkel. Status servis berganti setelah 4 detik. Simulasi pembayaran otomatis berlangsung 5 detik sesuai tujuan transaksi. Pilihan metode, pilihan dompet digital, pembayaran tunai, dan QRIS gagal menunggu tindakan pengguna.

## Jalur yang bisa diuji

- Masukkan nomor WhatsApp contoh seperti 081234567890 di A6. Ketuk Kirim kode OTP lalu ketik enam angka di A7.
- Di A8, pilih model dan tahun lalu ketik plat seperti B 4521 KXY. Coba plat tidak lengkap untuk membuka A8g.
- Masukkan kilometer di B10a dan simpan untuk kembali ke B1. Dari A9a, penyimpanan membawa pengguna ke A10.
- Buka C8b dan pilih perpanjangan sebelum sesi habis, atau tunggu hingga C8c untuk mencoba perpanjangan setelah sesi berakhir.
- Di F1, isi alamat beserta nomor bangunan, lalu lanjutkan ke pin lokasi. Buka G3d untuk mencoba pengisian alasan estimasi tinggi.
- E3g hanya memiliki tombol Batal sesuai Figma. Gunakan pemilih peran untuk membuka F3. G7g membawa pengguna kembali ke B1.

## Struktur

- `src/screens.json` menyimpan nama layar, ID node Figma, posisi area sentuh, navigasi dan timer.
- `src/variants.json` menyimpan varian komponen beserta pemicunya.
- `src/Player.tsx` mengatur pemutar, gulir, perubahan komponen dan area sentuh.
- `src/model.ts` berisi indeks skenario dan langkah di luar layar aplikasi.
- `src/Splash.tsx` dan `src/splashShapes.ts` membangun ulang splash dari 15 frame A1 Splash. Aset vektor, tulisan dan tombol ada di `public/splash`.
- `src/main.tsx` dan `src/style.css` membentuk wadah demo.
- `src/Scene.tsx` membaca `layers.json`. Setiap layer menyimpan posisi x dan y, lebar, tinggi, indeks gaya serta indeks daftar anak atau null. Koordinat relatif terhadap induk.
- `src/Fields.tsx` dan `fields.json` mengatur posisi kontrol dan isian sementara.
- `public/art` berisi foto dan ilustrasi. `public/screens` hanya menyimpan ikon dan diagram alur.
- `netlify.toml` berisi konfigurasi build produksi dan header. Folder `.netlify` dikecualikan dari Git.

Situs produksi tersedia di [Netlify](https://mrmontir-demo.netlify.app/). Konfigurasi build ada di repositori publik ini.
