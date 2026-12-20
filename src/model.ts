import data from "./screens.json";
import components from "./variants.json";
import {
  KeyRound,
  Wrench,
  Stethoscope,
  CalendarCheck,
  Banknote,
  BookOpen,
  Store,
  ClipboardList,
  MessagesSquare,
  Settings2,
  UsersRound,
  LayoutGrid,
  ListChecks,
  MapPin,
  TrafficCone,
  ScanLine,
  CircleHelp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Box = [number, number, number, number];
export type Command = {
  to?: string;
  variant?: string;
  chip?: boolean;
  single?: boolean;
  focus?: boolean;
  url?: string;
  back?: boolean;
  wait?: number;
  drag?: boolean;
  smart?: boolean;
  ease?: string;
  ms?: number;
  set?: string;
  value?: boolean;
};
export type Zone = {
  id: string;
  b: Box;
  label: string;
  a: Command[];
  group?: string;
  anchor?: Box;
  text?: string;
};
export type Screen = {
  name: string;
  nodeId: string;
  height: number;
  section: string;
  nav?: number;
  zones: Zone[];
};
export type Variant = { w: number; h: number; zones: Zone[] };
export const screens = data as unknown as Record<string, Screen>;
export const variants = components as unknown as Record<string, Variant>;
export const asset = (id: string) => "/screens/" + id + ".webp";
export const pad = (n: number) => String(n).padStart(2, "0");
export const opening = "A1.01";
export const splash = "A1.15";
export const isIntro = (id: string) => id.startsWith("A1.");
export type Mode = "motor" | "bengkel";
export type Scenario = {
  title: string;
  icon: LucideIcon;
  ids: string[];
  labels: string[];
  mode: Mode;
};
function scenario(
  mode: Mode,
  title: string,
  icon: LucideIcon,
  ids: string,
  labels: string,
): Scenario {
  return { mode, title, icon, ids: ids.split(" "), labels: labels.split("|") };
}
export const routes = [
  scenario(
    "motor",
    "Onboarding & masuk",
    KeyRound,
    "A1.01 A2 A5 A6 A6b A6c A7 A7b A7c A8 A8g A8g2 A9 A10 A11 B1a B1",
    "Splash screen|Pengenalan|Pilih peran|Masuk|Nomor belum lengkap|Nomor sudah benar|Verifikasi OTP|Kode belum cocok|Kode cocok|Tambah motor|Periksa plat|Plat sudah benar|Foto speedometer|Riwayat servis|Izin lokasi|Memuat beranda|Beranda",
  ),
  scenario(
    "motor",
    "Lapor masalah",
    Stethoscope,
    "C1 C2 C3 C5 C6 D2b D3 D4",
    "Ceritakan masalah|Periksa ringkasan|Cek bahaya|Dugaan awal|Kartu keluhan|Bandingkan penawaran|Booking|Konfirmasi",
  ),
  scenario(
    "motor",
    "Perawatan rutin",
    Wrench,
    "B1 B3 B4 B5 B6 B8",
    "Beranda|Jadwal rawat|Detail komponen|Cek mandiri|Hasil pemeriksaan|Perkiraan biaya",
  ),
  scenario(
    "motor",
    "Cari & pesan bengkel",
    Store,
    "D1 D1c D3a D3b D3c D3d D4f",
    "Daftar bengkel|Profil bengkel|Cara booking|Paket servis|Ringkasan pesanan|Pembayaran|Booking terkonfirmasi",
  ),
  scenario(
    "motor",
    "Pantau servis",
    ClipboardList,
    "D4a D5 D5c D5a D5g D5h D6",
    "Antrean langsung|Pantau servis|Hasil inspeksi|Pilih suku cadang|Sedang dikerjakan|Siap diambil|Nota servis",
  ),
  scenario(
    "motor",
    "Tanya Montir",
    MessagesSquare,
    "C7a C7b C7c C7g C8",
    "Konfirmasi tarif|Metode pembayaran|Bayar QRIS|Sesi siap|Chat montir",
  ),
  scenario(
    "motor",
    "Pembayaran & riwayat",
    Banknote,
    "D6 D6a D6b D7 D7a E1 E2 E2d",
    "Nota servis|Bayar QRIS|Pembayaran berhasil|Beri ulasan|Ulasan terkirim|Paspor motor|Detail servis|Detail transaksi",
  ),
  scenario(
    "bengkel",
    "Daftar bengkel",
    Store,
    "F1 F1b F1c F1a F2 F3g1 F3g2 F3g3 F3",
    "Pendaftaran|Alamat belum lengkap|Data sudah benar|Pin lokasi|Verifikasi|Panduan 1|Panduan 2|Panduan 3|Hari ini",
  ),
  scenario(
    "bengkel",
    "Kelola antrean",
    CalendarCheck,
    "F3 F3a F3b F3c F8",
    "Hari ini|Antrean booking|Atur slot|Panggil antrean|Terima motor",
  ),
  scenario(
    "bengkel",
    "Keluhan masuk",
    MessagesSquare,
    "F4 F5 F6 F7 F4a",
    "Kotak masuk|Detail keluhan|Asisten diagnosa|Biaya pengecekan|Terkirim",
  ),
  scenario(
    "bengkel",
    "Terima & servis motor",
    ScanLine,
    "F8 G1 G1a G2 G3 G4 G5",
    "Terima motor|Order servis|Izin kamera|Inspeksi digital|Estimasi|Pengerjaan|Nota",
  ),
  scenario(
    "bengkel",
    "Nota & pembayaran",
    Banknote,
    "G5 G5a G5d G7j G7k",
    "Nota servis|Kirim nota|Pembayaran diterima|Riwayat transaksi|Detail transaksi",
  ),
  scenario(
    "bengkel",
    "Pelanggan",
    UsersRound,
    "G6 G6a G6b G6f",
    "Pelanggan|Semua pelanggan|Ulasan masuk|Balas ulasan",
  ),
  scenario(
    "bengkel",
    "Bengkel saya",
    Settings2,
    "G7 G7a G7b G7d G7e G7i",
    "Bengkel saya|Katalog jasa|Katalog part|Paket servis|Tim montir|Laporan bulanan",
  ),
  scenario(
    "motor",
    "Status & label",
    ListChecks,
    "D4 D5 D5a D5g D5h D6 D7",
    "Booking|Diperiksa|Menunggu persetujuan|Dikerjakan|Siap diambil|Nota|Ulasan",
  ),
  scenario(
    "motor",
    "Izin kamera & lokasi",
    MapPin,
    "A8d A8e A8f A11 A11a A11b A11c",
    "Izin kamera|Pop-up izin|Isi km manual|Izin lokasi|Pop-up izin|Lokasi tidak aktif|Pilih area",
  ),
  scenario(
    "motor",
    "Kondisi khusus",
    TrafficCone,
    "B1a D1f E1b D2d C8a B1b D7a",
    "Memuat|Offline|Riwayat kosong|Belum dijawab|Montir belum membalas|Servis berjalan|Ulasan terkirim",
  ),
  scenario(
    "bengkel",
    "Kondisi khusus",
    TrafficCone,
    "F4d G2c G5g G3d G3e",
    "Kotak masuk kosong|Fotokan temuan|Total berbeda|Harga tinggi|Alasan sudah diisi",
  ),
  scenario(
    "motor",
    "Sesi Tanya Montir",
    MessagesSquare,
    "C8b C8b2 C8c C8d C8e",
    "Sisa dua menit|Perpanjang sekarang|Sesi habis|Konfirmasi bayar|Sesi diperpanjang",
  ),
  scenario(
    "motor",
    "Izin ditolak",
    MapPin,
    "A8f A11b A11c",
    "Kamera tidak diizinkan|Lokasi tidak aktif|Pilih area",
  ),
  scenario(
    "motor",
    "Akun & profil",
    Settings2,
    "E3 E3a E3b E3c E3d E3g",
    "Profil|Edit profil|Akun dan keamanan|Notifikasi|Privasi dan data|Pindah mode",
  ),
  scenario(
    "bengkel",
    "Bantuan bengkel",
    CircleHelp,
    "G7l G7m1 G7m2 G7m3 G7m4 G7m5 G7n",
    "Pusat bantuan|Booking|Slot harian|Estimasi|Nota|Komplain|Chat tim mitra",
  ),
  scenario(
    "motor",
    "Widget",
    LayoutGrid,
    "B9 B9a B9b B4 B3",
    "Layar utama|Layar kunci|Panduan|Detail komponen|Jadwal rawat",
  ),
  scenario(
    "motor",
    "Pesan servis langsung",
    Store,
    "B3 B4 D1e D1d D3a D3b D3c D3d D4f",
    "Jadwal rawat|Detail komponen|Pilih bengkel|Profil bengkel|Cara booking|Paket servis|Ringkasan|Bayar paket|Booking terkonfirmasi",
  ),
  scenario(
    "motor",
    "Antrean & suku cadang",
    CalendarCheck,
    "D3 D4 D4a D5 D5c D5a D5b D5g D6",
    "Booking|Konfirmasi|Antrean langsung|Pantau servis|Hasil inspeksi|Pilih suku cadang|Pilihan terkirim|Pengerjaan|Nota",
  ),
  scenario(
    "motor",
    "Isi km manual",
    ScanLine,
    "A9a A9a2 A9a3 A10",
    "Kolom kosong|Sedang mengetik|Angka terisi|Riwayat servis",
  ),
  scenario(
    "motor",
    "Mengingatkan servis",
    Wrench,
    "E4 B3 B4 B8 D1e D4f",
    "Notifikasi|Jadwal rawat|Detail komponen|Perkiraan biaya|Pilih bengkel|Konfirmasi",
  ),
  scenario(
    "motor",
    "Nomor antrean",
    CalendarCheck,
    "C6 D2b D3 D4 D4a D4b",
    "Kartu keluhan|Penawaran|Booking|Konfirmasi|Antrean digital|Petunjuk arah",
  ),
  scenario(
    "motor",
    "Izin biaya",
    Banknote,
    "D5c D5a D5b D5g D6 D6a D6b",
    "Hasil inspeksi|Pilih suku cadang|Pilihan terkirim|Pengerjaan|Nota|Bayar QRIS|Pembayaran berhasil",
  ),
  scenario(
    "motor",
    "Riwayat servis",
    BookOpen,
    "D6b E1 E2 E2a E2b",
    "Pembayaran berhasil|Paspor motor|Detail servis|Klaim garansi|Klaim terkirim",
  ),
  scenario(
    "motor",
    "Update km",
    ScanLine,
    "B10 B10a B10a2 B10a3 B1",
    "Foto speedometer|Koreksi angka|Sedang mengetik|Simpan angka km|Beranda",
  ),
];
export const chapters = [
  0, 1, 2, 10, 14, 24, 15, 6, 23, 22, 16, 26, 1, 27, 10, 28, 29,
];
export const mainCount = 11;
export const exceptions = new Set(
  [16, 17, 18, 19, 25]
    .flatMap((i) => routes[i].ids)
    .concat([
      "A6b",
      "A6c",
      "A7b",
      "A7c",
      "A8g",
      "A8g2",
      "A8h",
      "E3a2",
      "F1b",
      "F1c",
      "F8a",
      "G2b",
      "F3g1",
      "F3g2",
      "F3g3",
    ]),
);
export const maps = [
  "35-2",
  "35-173",
  "36-130",
  "36-265",
  "36-373",
  "2144-597",
  "4033-656",
  "4033-858",
  "4033-1041",
  "4194-837",
  "4194-975",
  "4200-344",
  "4200-375",
  "4200-409",
  "4200-444",
  "4200-476",
  "4200-511",
];
export const titles = [
  "Onboarding & masuk",
  "Motor bermasalah",
  "Perawatan rutin",
  "Pelanggan datang langsung",
  "Status & label",
  "Antrean & suku cadang",
  "Izin kamera & lokasi",
  "Pembayaran & transaksi",
  "Pesan servis langsung",
  "Widget dan pengingat rawat",
  "Kondisi khusus di alur utama",
  "Mengingatkan servis",
  "Observasi keluhan",
  "Nomor antrean",
  "Transparansi part",
  "Izin biaya",
  "Riwayat servis",
];
export const featured: Record<Mode, number[]> = {
  motor: [0, 1, 2, 3, 4, 5, 6, 30, 25, 22, 16],
  bengkel: [7, 8, 9, 10, 11, 12, 13, 17],
};
export const classify = (id: string): Mode =>
  /^[FG]/.test(id) ? "bengkel" : "motor";
export const screenTitle = (id: string) =>
  isIntro(id) ? "Splash screen" : screens[id]?.name.split(" | ")[0] || id;
export function routeFor(id: string, prev = -1) {
  if (isIntro(id)) return 0;
  if (routes[prev]?.ids.includes(id)) return prev;
  if (/^A9a/.test(id)) return 25;
  if (/^C8[b-e]/.test(id)) return 18;
  if (id === "B1" && prev !== 0) return 2;
  if (id === "F3" && prev !== 7) return 8;
  const found = routes.findIndex((r) => r.ids.includes(id));
  if (found !== -1) return found;
  const map: Record<string, number> = {
    A: 0,
    B: 2,
    C: 1,
    D: 3,
    E: 6,
    F: 8,
    G: 10,
  };
  if (/^C7/.test(id)) return 5;
  if (/^D[45]/.test(id)) return 4;
  if (/^D[67]/.test(id)) return 6;
  if (/^E3/.test(id)) return 20;
  if (/^F1/.test(id)) return 7;
  if (/^F[4567]/.test(id)) return 9;
  if (/^G5/.test(id)) return 11;
  if (/^G6/.test(id)) return 12;
  if (/^G7/.test(id)) return 13;
  return map[id[0]] ?? 0;
}
export function stepFor(id: string, r: Scenario) {
  if (isIntro(id)) return 0;
  const exact = r.ids.indexOf(id);
  if (exact !== -1) return exact;
  const stem = id.match(/^[A-Z]\d+/)?.[0];
  return r.ids.findIndex(
    (x) => x === stem || x.match(/^[A-Z]\d+/)?.[0] === stem,
  );
}
