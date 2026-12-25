# PROGRESS — SPK TOPSIS Seleksi Supplier Kosmetik

Diperbarui: 2026-12-25

## Status fase

| Fase | Cakupan | Issue | Status |
|---|---|---|---|
| 1 | Fondasi aplikasi + dasbor proyek Mode Lokal | #1 | Selesai, diverifikasi pengguna |
| 2 | Kriteria, bobot, ringkasan langsung, Simpan Perubahan | #2 | Belum mulai |
| 3 | Supplier, matriks nilai, status kelengkapan | #3 | Belum mulai |
| 4 | Mesin TOPSIS + tab Perhitungan & Ranking | #4 | Belum mulai |
| 5 | Template dan impor XLSX | #5 | Belum mulai |
| 6 | Login Google + Firestore khusus Pemilik | #6 | Belum mulai |
| 7 | README setup Firebase/env/Vercel + `.env.example` | #7 | Belum mulai |
| 8 | Responsif, aksesibilitas, verifikasi rilis | #8 | Belum mulai |

## Fase 1 — Issue #1 (selesai)

Yang dikerjakan:

- Scaffold Next.js App Router + React + TypeScript strict + Tailwind CSS v4 + ESLint + Vitest; skrip `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:run`; dependensi `lucide-react`, `firebase`, `xlsx`.
- Deteksi mode build dari lima env `NEXT_PUBLIC_*` (`lib/config/mode.ts`). Tanpa env lengkap aplikasi aktif dalam Mode Lokal dengan banner kuning menetap dan indikator mode di sidebar desktop maupun header ponsel.
- Tipe domain `Proyek`, `Kriteria`, `Supplier`, `TipeKriteria` dengan nama field PRD §10, validasi proyek (nama wajib, trim, deskripsi opsional), dan generator ID klien (`lib/domain/proyek.ts`).
- Kontrak `ProyekRepository` (`daftar`, `ambil`, `buat`, `simpan`, `hapus`, `langgananDaftar`, `langgananProyek`) dan adaptor `localStorage` dengan kunci `spk-topsis:projects:v1`; tanpa seed; data rusak ditolak dengan pesan terkendali.
- Kerangka aplikasi: `AppShell` (sidebar desktop, sheet menu ponsel, skip link), komponen UI dasar (`Button`, `Input`/`Textarea`, `Dialog` aksesibel, `KonfirmasiDialog`, `Badge`, `Card`, `Skeleton`, `ToastProvider`).
- Dasbor `/`: kartu proyek terurut `diperbaruiPada` terbaru, jumlah kriteria/supplier, waktu `id-ID`, dialog buat/ubah, hapus dengan konfirmasi, state loading/empty/error + Coba Lagi.
- Ruang kerja `/proyek/[id]`: header proyek, tiga tab placeholder (Kriteria & Bobot, Alternatif & Nilai, Perhitungan & Ranking), dan layar "Proyek tidak ditemukan" dengan tautan kembali.

Verifikasi:

- `npm run lint`, `npm run typecheck`, `npm run test:run` (3 file, 30 tes lulus), `npm run build` lulus.
- Uji asap Chrome headless pada lebar 360, 768, dan 1280 px: tidak ada overflow horizontal; buat proyek lewat dialog, buka ruang kerja, reload mempertahankan data, hapus proyek, dan rute proyek tak dikenal tampil sesuai harapan.
- Belum ada tes E2E browser permanen (sesuai PRD §15).

Catatan:

- `npm install` memberi peringatan engine karena paket Firebase meminta Node ≥ 24.12 sedangkan mesin saat ini Node 22.13.1; `npm audit` melaporkan 3 celah high severity. Belum ditangani karena Firebase baru dipakai pada Fase 6.
- Keputusan arsitektur Fase 1 dicatat di `CONTEXT.md`.

## Berikutnya

Fase 2 (Issue #2): kriteria, bobot, ringkasan bobot langsung, Simpan Perubahan global — menunggu persetujuan eksplisit sebelum dikerjakan.
