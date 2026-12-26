# PROGRESS — SPK TOPSIS Seleksi Supplier Kosmetik

Diperbarui: 2026-12-26

## Status fase

| Fase | Cakupan | Issue | Status |
|---|---|---|---|
| 1 | Fondasi aplikasi + dasbor proyek Mode Lokal | #1 | Selesai, diverifikasi pengguna |
| 2 | Kriteria, bobot, ringkasan langsung, Simpan Perubahan | #2 | Selesai, diverifikasi pengguna |
| 3 | Supplier, matriks nilai, status kelengkapan | #3 | Selesai, diverifikasi pengguna |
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

## Fase 2 — Issue #2 (selesai, diverifikasi pengguna)

Yang dikerjakan:

- Domain kriteria murni (`lib/domain/kriteria.ts`): validasi nama wajib dan unik case-insensitive setelah trim, tipe hanya `benefit`/`cost`, bobot numerik finite > 0; `bacaBobot`; tambah/ubah kriteria mempertahankan ID; hapus kriteria membersihkan kunci `nilai[kriteriaId]` dari semua supplier.
- Ringkasan bobot murni (`lib/domain/bobot.ts`): total `B = Σbⱼ` dan `wⱼ = bⱼ / B`; total di luar toleransi `0.0001` tetap dinormalkan dengan peringatan; bobot tidak valid ditandai dan tidak dinormalkan.
- Salinan kerja murni (`lib/domain/working-copy.ts`): state `salinan`, `tersimpan`, `dirty`, `sedangMenyimpan`, `galatSimpan`; reducer mutasi kriteria, `mulaiSimpan`, `simpanBerhasil` (suntingan selama simpan tidak hilang), `simpanGagal` (salinan kerja dan status dirty dipertahankan), perbandingan proyek kanonik, dan `periksaKelayakanSimpan`.
- `WorkspaceProvider` berlangganan proyek lewat repositori dan memegang satu salinan kerja per proyek terbuka; notifikasi langganan tidak menimpa salinan saat dirty. `Simpan Perubahan` menulis seluruh dokumen lewat `repo.simpan`, menampilkan toast sukses/gagal, dan menyediakan Coba Lagi.
- UI ruang kerja: `WorkspaceHeader` (status "Perubahan belum tersimpan"/"Semua perubahan tersimpan", tombol "Simpan Perubahan"/"Menyimpan…", alert galat + Coba Lagi); `CriteriaTab` + `CriteriaForm` (form inline tambah/ubah, validasi inline nama/tipe/bobot, fokus ke field tidak valid); `WeightSummary` (tabel `bⱼ`/`wⱼ` 4 desimal dengan titik, total B, peringatan/galat; draf form aktif ikut dihitung langsung saat mengetik); konfirmasi hapus kriteria menyebut jumlah supplier terdampak.
- `UnsavedChangesGuard`: `beforeunload` saat dirty dan dialog konfirmasi saat klik tautan internal meninggalkan ruang kerja ("Tetap di Halaman"/"Tinggalkan Halaman"); pindah tab ruang kerja tidak memicu peringatan. `Input` bersama diberi tinggi minimal 44 px.
- Tab Alternatif & Nilai serta Perhitungan & Ranking tetap placeholder; tidak ada perhitungan TOPSIS pada fase ini.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (6 file, 72 tes lulus), `npm run build` lulus.
- Uji asap Chrome headless (360, 768, 1280 px) untuk alur kriteria & bobot: validasi inline, ringkasan live, total ≠ 1 tetap menormalkan, bobot tidak valid tidak menormalkan, ID kriteria tetap saat diubah, hapus kriteria membersihkan nilai supplier, konfirmasi menyebut jumlah supplier terdampak, gagal simpan mempertahankan salinan kerja + Coba Lagi, sukses simpan dan bertahan setelah refresh, proyek nol kriteria dapat disimpan, pindah tab tanpa peringatan, guard tautan internal + `beforeunload` nyata saat reload, serta tidak ada overflow horizontal dan kontrol utama ≥ 44 px pada 360 px.
- Belum ada tes E2E browser permanen (sesuai PRD §15).
- Diverifikasi pengguna pada 2026-12-25.

Catatan dan batasan:

- Guard saat ini mencegat klik tautan internal same-origin dan `beforeunload` (reload/tutup tab); tombol back/forward browser belum dicegat (ditandai `shortcut:` di `UnsavedChangesGuard`, ditinjau ulang bila blocker router Next.js tersedia).
- UI supplier belum ada; uji dampak hapus kriteria menyiapkan `alternatif` sementara langsung di data uji browser, bukan fitur aplikasi. Fase 3 akan menggantinya dengan UI supplier.
- Toast sukses/gagal dan status header memakai `role="status"`/`role="alert"`; tidak ada perubahan skema data atau dependensi baru.

## Redesain UI (antislop-ui)

Yang dikerjakan:

- Menyesuaikan seluruh tampilan dengan arah visual PRD §8: tema terang dashboard admin, kanvas warm-neutral, aksen plum bernuansa kosmetik, kartu putih datar, badge benefit hijau (`sage`) dan cost amber (`ochre`), serta tipografi Plus Jakarta Sans lewat `next/font/google`.
- Menetapkan token warna, radius, fokus, kursor, dan `prefers-reduced-motion` di `app/globals.css`; radius bertingkat (`rounded-xl` untuk kartu/dialog, `rounded-lg` untuk kontrol/panel, `rounded-md` untuk badge) dan bayangan hanya untuk overlay (dialog, toast, sheet menu ponsel).
- Mendesain ulang kerangka aplikasi: sidebar desktop, sheet menu ponsel dengan focus trap, Esc, dan pengembalian fokus, skip link, banner Mode Lokal, serta indikator mode di sidebar dan header ponsel.
- Menyelaraskan komponen bersama (`Button`, `Card`, `Badge`, `Input`/`Textarea`, `Dialog`, `ToastProvider`, `Skeleton`) dan layar dasbor/ruang kerja: tab bernomor `01/02/03` sebagai motif alur, form kriteria sebagai pita flush di dalam kartu, ringkasan bobot dalam satu panel tanpa scrollbar internal, serta state kosong/loading/galat dan fokus ke field tidak valid.
- Tidak menambah dependensi, tidak mengubah skema data atau perilaku domain; tab Alternatif & Nilai serta Perhitungan & Ranking tetap placeholder.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (6 file, 72 tes lulus), `npm run build` lulus.
- Smoke Chrome headless pada build produksi di 1280, 768, dan 360 px: alur proyek (buat, validasi kosong, ubah, hapus batal/konfirmasi, buka, data rusak + Coba Lagi, rute proyek tak dikenal), menu ponsel, alur kriteria & bobot, gagal simpan + Coba Lagi, guard perubahan belum tersimpan, `beforeunload`, tanpa overflow horizontal, kontrol utama ≥ 44 px, dan tanpa console error runtime.
- Delivery Gate `antislop-ui` lulus untuk keempat blok dan UI Skill Checklist.
- Belum ada tes E2E browser permanen (sesuai PRD §15).
- Diverifikasi pengguna pada 2026-12-26.

## Fase 3 — Issue #3 (selesai, diverifikasi pengguna)

Yang dikerjakan:

- Domain supplier murni (`lib/domain/supplier.ts`): nama wajib dan unik setelah trim serta case-insensitive, tambah/ubah nama mempertahankan `id` dan `nilai`, hapus supplier hanya menghapus entrinya.
- Domain nilai murni (`lib/domain/nilai.ts`): `apakahNilaiValid`, `bacaNilai` (angka finite ≥ 0 dengan titik desimal; teks, negatif, non-finite, dan notasi non-desimal ditolak), `aturNilaiSupplier` (kunci tidak ada berarti belum diisi), serta helper `pindahSel` untuk navigasi keyboard.
- Kelengkapan murni (`lib/domain/kelengkapan.ts`): status per supplier ("Lengkap" atau "Belum lengkap (k sel)"), kriteria baru otomatis dihitung belum diisi, dan `periksaPrasyaratPerhitungan` untuk checklist kekurangan tanpa ranking parsial.
- Salinan kerja (`lib/domain/working-copy.ts`): aksi `tambahSupplier`, `ubahSupplier`, `hapusSupplier`, `ketikNilai`, `rapikanNilai`; draf sel tidak valid disimpan di `draftNilai` (tidak pernah masuk `salinan`), sel kosong menghapus kunci `nilai`, hapus kriteria/supplier membersihkan draf terkait, dan `hitungNilaiTidakValid` memblokir Simpan Perubahan.
- `WorkspaceProvider` meneruskan aksi supplier dan nilai; `Simpan Perubahan` menolak dengan toast bila masih ada sel tidak valid. UI: `AlternatifTab`, `SupplierList` + form inline/konfirmasi hapus, `ValueMatrix` dengan wadah gulir horizontal dan header nama/tipe/bobot, `ValueCell` dengan galat inline, `CompletenessBadge`, `PrerequisitesChecklist`, dan `PerhitunganTab` (prasyarat + banner perubahan belum tersimpan, tanpa ranking).
- State kosong: tanpa kriteria mengarahkan ke tab Kriteria & Bobot, tanpa supplier menampilkan ajakan tambah; empty state tab Perhitungan memuat tombol ke tab terkait.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (9 file, 105 tes lulus), `npm run build` lulus.
- Smoke Chrome headless build produksi 1280, 768, dan 360 px: CRUD supplier dengan validasi nama kosong/duplikat dan konfirmasi hapus, matriks nilai dengan validasi teks/negatif inline dan blokir simpan, nilai 0 tetap terhitung terisi, status kelengkapan akurat saat tambah/hapus kriteria, navigasi keyboard Tab/Shift+Tab/panah/Enter, gulir horizontal tabel tanpa overflow halaman, simpan bertahan setelah refresh, empty state dan prasyarat tab Perhitungan, tanpa error console/runtime.
- Delivery Gate `antislop-ui` lulus untuk UI baru; belum ada tes E2E browser permanen (sesuai PRD §15).
- Diverifikasi pengguna pada 2026-12-26.

## Berikutnya

Fase 4 (Issue #4): mesin TOPSIS 8 langkah dan tab Perhitungan & Ranking. Menunggu persetujuan eksplisit sebelum dikerjakan.
