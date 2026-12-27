# PROGRESS — SPK TOPSIS Seleksi Supplier Kosmetik

Diperbarui: 2026-12-27

## Status fase

| Fase | Cakupan | Issue | Status |
|---|---|---|---|
| 1 | Fondasi aplikasi + dasbor proyek Mode Lokal | #1 | Selesai, diverifikasi pengguna |
| 2 | Kriteria, bobot, ringkasan langsung, Simpan Perubahan | #2 | Selesai, diverifikasi pengguna |
| 3 | Supplier, matriks nilai, status kelengkapan | #3 | Selesai, diverifikasi pengguna |
| 4 | Mesin TOPSIS + tab Perhitungan & Ranking | #4 | Selesai, diverifikasi pengguna |
| 5 | Template dan impor XLSX | #5 | Selesai, diverifikasi pengguna |
| 6 | Login Google + Firestore khusus Pemilik | #6 | Selesai, diverifikasi pengguna |
| 7 | README setup Firebase/env/Vercel + `.env.example` | #7 | Selesai, diverifikasi pengguna |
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

## Fase 4 — Issue #4 (selesai, diverifikasi pengguna)

Yang dikerjakan:

- Formatter angka bersama (`lib/format/angka.ts`): tampilan 4 desimal dengan titik desimal tanpa pemisah ribuan, `-0.0000` dinormalkan menjadi `0.0000`; semua perhitungan tetap presisi penuh.
- Mesin TOPSIS murni (`lib/topsis/types.ts`, `engine.ts`, `index.ts`): `hitungTopsis(proyek)` mengembalikan prasyarat, peringatan, 8 langkah (bobot relatif, matriks X, normalisasi R, matriks berbobot Y, A⁺/A⁻, jarak D⁺/D⁻, nilai preferensi V, ranking), serta ranking akhir. Bila prasyarat belum lengkap atau bobot tidak valid, hasil hanya checklist kekurangan tanpa ranking parsial.
- Kasus tepi: total bobot di luar `0.0001` tetap dinormalkan dengan peringatan; kolom nol menghasilkan `rᵢⱼ = 0` dengan peringatan menyebut nama kriteria; `D⁺ + D⁻ = 0` menghasilkan `Vᵢ = 0` dengan catatan; nilai V sama persis memakai peringkat kompetisi (mis. 1, 1, 3) dan urutan tampil nama supplier menaik. Tabel tiap langkah memuat nilai 4 desimal dan substitusi angka.
- UI dipindah ke `components/perhitungan/`: `PerhitunganTab` (banner perubahan belum tersimpan + prasyarat/checklist atau hasil), `RankingSummary` di atas kartu langkah, `StepAccordion` (8 kartu awalnya tertutup, tombol `aria-expanded`/`aria-controls`, panel `role="region"`), `StepTable` dalam wadah gulir horizontal, dan `PrerequisitesChecklist` dengan tombol pindah tab. File placeholder lama di `components/workspace/` dihapus.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (14 file, 159 tes lulus setelah Fase 5), `npm run build` lulus.
- Tes mesin `lib/topsis/engine.test.ts` dan formatter `lib/format/angka.test.ts` (25 tes): contoh acuan manual benefit/cost sampai 4 desimal, total bobot ≠ 1, kolom nol, `D⁺ = D⁻ = 0`, seri (1, 1, 3) dengan urutan nama, seluruh prasyarat belum lengkap, bobot tidak valid, dan performa 50 supplier × 20 kriteria.
- Smoke Chrome headless build produksi 1280 dan 360 px: ringkasan ranking cocok hitungan manual, 8 kartu awalnya tertutup dan bisa dibuka-tutup, isi tabel/rumus/substitusi, banner dirty dan perhitungan memakai salinan kerja, prasyarat tanpa ranking parsial, peringatan bobot/kolom nol/D⁺+D⁻/seri, tabel lebar menggulir di wadahnya tanpa overflow halaman, tanpa error console/runtime.
- Delivery Gate `antislop-ui` lulus untuk UI baru; belum ada tes E2E browser permanen (sesuai PRD §15).
- Diverifikasi pengguna pada 2026-12-26.

## Fase 5 — Issue #5 (selesai, diverifikasi pengguna)

Yang dikerjakan:

- Pipeline XLSX murni (`lib/xlsx/`): `types.ts`, `validate.ts` (validasi grid per sel dengan referensi alamat seperti `C2`), `read.ts` (hanya `.xlsx` dan sheet pertama, cek tanda ZIP agar file rusak/teks acak ditolak), `template.ts` (template contoh 3 kriteria + 2 supplier dan unduhan `.xlsx` di browser), `plan.ts` (rencana/pratinjau), dan `apply.ts` (penerapan ke dokumen proyek tanpa mutasi input).
- Aturan impor: kriteria file menggantikan seluruh kriteria proyek; nama sama (trim, case-insensitive) mempertahankan `id` dan mengambil data file; kriteria baru mendapat `id` baru; kriteria yang hilang dihapus beserta kunci nilainya dari semua supplier. Supplier dengan nama sama mempertahankan `id` dan nama proyek lalu nilainya diganti; supplier baru ditambahkan; supplier proyek yang tidak ada di file dibiarkan dan dapat menjadi belum lengkap untuk kriteria baru. Sel nilai kosong diperbolehkan sebagai belum diisi, bukan `0`. Satu kesalahan saja memblokir penerapan.
- Integrasi UI: `components/workspace/XlsxActions.tsx` (tombol `Unduh Template` dan `Impor XLSX`) dipasang di `AlternatifTab` termasuk saat belum ada kriteria; `components/xlsx/ImportDialog.tsx` bertahap pilih file → memproses → daftar galat per sel atau pratinjau (kriteria ditambah/diperbarui/dihapus, supplier ditambah/diperbarui/dibiarkan, status belum lengkap) → konfirmasi. Bila salinan kerja dirty, dialog menjelaskan suntingan belum tersimpan akan dibuang.
- `WorkspaceProvider.terapkanImpor` menghitung ulang rencana dari data tersimpan terbaru, menyimpan langsung lewat repositori aktif, lalu aksi reducer `imporBerhasil` menjadikan hasil tersimpan sebagai salinan kerja bersih. Bila penyimpanan gagal, salinan kerja dan data tersimpan tidak berubah, dialog menampilkan galat dan tombol Coba Simpan Lagi.
- Tes `lib/xlsx/*.test.ts` + `working-copy.test.ts`: validasi semua aturan dan galat per sel, skenario tambah/ubah/hapus kriteria dan supplier, sel kosong, template round-trip, file rusak/bukan `.xlsx` ditolak tanpa mutasi.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (14 file, 159 tes lulus), `npm run build` lulus.
- Smoke Chrome headless build produksi 1280 dan 360 px: unduh template menghasilkan file sesuai kontrak, file invalid menampilkan galat per sel (`B2`, `B3`, `B4`, `C4`, `A5`) tanpa mengubah data, file `.txt` dan `.xlsx` rusak ditolak, suntingan salinan kerja tetap utuh setelah impor gagal, impor template pada proyek dirty menampilkan pratinjau lengkap lalu membuang suntingan dan menyimpan langsung, ID kriteria/supplier yang cocok dipertahankan, supplier yang dibiarkan menjadi belum lengkap, hasil bertahan setelah refresh, impor template ke proyek kosong berhasil tanpa galat, impor ulang file sama melaporkan tidak ada perubahan, dialog muat di 360 px, Esc menutup dialog dan mengembalikan fokus ke tombol pemicu, tanpa error console/runtime.
- Delivery Gate `antislop-ui` lulus untuk UI baru; belum ada tes E2E browser permanen (sesuai PRD §15).
- Diverifikasi pengguna pada 2026-12-26.

## Fase 6 — Issue #6 (selesai, diverifikasi pengguna)

Yang dikerjakan:

- Aturan pemilik (`lib/auth/owner.ts`): `normalisasiEmail`, `apakahEmailPemilik` (trim dan lowercase, menolak email kosong), dan `PESAN_AKUN_BUKAN_PEMILIK`.
- Klien Firebase browser (`lib/firebase/client.ts`): inisialisasi lazy dan validasi lima env; `lib/firebase/auth.ts` menyediakan login Google via `signInWithPopup`, logout, pemantau sesi, dan pemetaan galat auth populer ke pesan Indonesia.
- Adaptor Firestore (`lib/storage/firestore-repository.ts`): mengimplementasikan `ProyekRepository` penuh pada koleksi `projects`, validasi snapshot `unknown` secara mendalam (fail closed), mempertahankan `dibuatPada`, memperbarui `diperbaruiPada`, pengurutan `diperbaruiPada` menurun lalu `id` menaik, serta pemetaan galat Firestore ke pesan Indonesia. `getRepositori()` memilih adaptor Firestore hanya di Mode Firebase.
- Firestore Rules (`firestore.rules`): hanya `read`/`write` pada `projects/{projectId}` untuk pengguna terautentikasi yang email token (lowercase) sama dengan placeholder `ganti_dengan_email_pemilik`; seluruh akses lain ditolak.
- UI auth (`components/auth/`): `AuthProvider` (mode lokal langsung `siap` tanpa memanggil Firebase; mode Firebase memantau sesi, mengeluarkan akun non-pemilik dengan pesan penolakan), `RouteGuard` (loading, galat + Coba Lagi, redirect ke `/login` sebelum konten dirender), `LoginForm` (tombol "Masuk dengan Google", status memproses, pesan penolakan/galat), halaman `/login`, dan tombol Keluar beserta email pemilik di footer sidebar/sheet `AppShell`.
- Layout dan rute: `/login` di Mode Lokal dialihkan server-side ke `/`; dasbor dan ruang kerja dibungkus `RouteGuard`; `AuthProvider` membungkus `ToastProvider` dan `AppShell`.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (16 file, 191 tes lulus), `npm run build` (Mode Lokal) lulus.
- `npm run build` dengan lima env dummy (Mode Firebase) lulus dan menghasilkan rute `/`, `/login`, `/proyek/[id]`.
- Smoke Chrome headless Mode Lokal (1280 dan 360 px): dasbor tanpa login, banner/indikator Mode Lokal, buat proyek dan bertahan setelah refresh, `/login` dialihkan ke dasbor, tidak ada loading auth yang tertahan, tanpa overflow dan tanpa error console/runtime.
- Smoke Chrome headless Mode Firebase dengan konfigurasi dummy tanpa kredensial: `/` dan `/proyek/tidak-ada` dialihkan ke `/login`, formulir login tampil dengan tombol minimal 44 px, tanpa overflow pada 360 px, tidak ada konten dasbor/ruang kerja yang bocor sebelum autentikasi, tanpa error runtime.
- Verifikasi live Firebase (login Google pemilik, penolakan akun non-pemilik, persistensi sesi setelah refresh, serta baca/tulis Firestore dengan Rules terpasang) diverifikasi pengguna pada 2026-12-27. Daftar periksa manual tersedia di `README.md`.

## Fase 7 — Issue #7 (selesai, diverifikasi pengguna)

Yang dikerjakan:

- `README.md` berbahasa Indonesia: prasyarat, cara menjalankan Mode Lokal, urutan penyiapan Firebase (proyek, aplikasi web, Google provider, authorized domains, Firestore, Rules dengan email pemilik), pengisian env lokal, pembuatan repo GitHub privat, impor dan deploy Vercel beserta env, format data dan keamanan, troubleshooting, serta daftar periksa manual Mode Firebase.
- `.env.example` hanya memuat lima variabel `NEXT_PUBLIC_*` dengan placeholder, tanpa nilai asli.
- `.gitignore` menambahkan `.vercel/`; aturan `.env*` dan pengecualian `!.env.example` tetap berlaku.
- Cuplikan Rules di README disamakan dengan `firestore.rules`.

Verifikasi:

- Nama env di README dan `.env.example` cocok dengan `lib/config/mode.ts`; tidak ada em dash/en dash pada README dan `.env.example`.
- `git check-ignore -v .env.local .env .env.example` mengonfirmasi `.env` dan `.env.local` terabaikan sedangkan `.env.example` tidak; isi `.env` tidak dibaca.
- Diverifikasi pengguna pada 2026-12-27.

## Penyiapan proyek Firebase (`topsis-psk-web`)

Yang dikerjakan:

- Firebase MCP dipakai untuk login ulang, memilih proyek `topsis-psk-web` (aplikasi web `SPK TOPSIS`), dan mengambil konfigurasi SDK web.
- `firebase.json`, `.firebaserc`, dan `firestore.indexes.json` dibuat melalui `firebase_init`; Google Sign-In diaktifkan dan Firestore Rules berisi email pemilik diterapkan melalui `firebase_deploy`.
- `firestore.rules` diisi email pemilik dalam huruf kecil; README disesuaikan agar tidak lagi menganggap placeholder Rules masih dipakai.
- `.env.local` (diabaikan git) diisi lima variabel `NEXT_PUBLIC_*` dan `NEXT_PUBLIC_OWNER_EMAIL`; build ulang membuat aplikasi berjalan di Mode Firebase.

Verifikasi:

- Rules terpasang dibaca ulang lewat MCP dan cocok dengan `firestore.rules`.
- `npm run lint`, `npx tsc --noEmit`, `npm run test:run` (16 file, 191 tes lulus), dan `npm run build` lulus dengan `.env.local`.
- Smoke Chrome headless pada build Mode Firebase: `/` dan `/proyek/tidak-ada` dialihkan ke `/login`, formulir login tampil, tombol minimal 44 px, tidak overflow pada 360 px, dan tidak ada error console/runtime.
- Login Google nyata dengan akun pemilik diverifikasi pengguna pada 2026-12-27.

Catatan:

- Domain Vercel tetap perlu ditambahkan ke Authorized domains Firebase saat aplikasi di-deploy ke Vercel.
- Rahasia/konfigurasi lokal tidak di-commit; hanya berkas konfigurasi CLI Firebase yang dilacak.

## Akses semua akun Google (2026-12-27)

Yang dikerjakan:

- `firestore.rules` diubah menjadi `allow read, write: if request.auth != null;` untuk `projects/{projectId}`, lalu dideploy ke proyek `topsis-psk-web` dan diverifikasi lewat Firebase Rules API.
- `AuthProvider` tidak lagi memeriksa `NEXT_PUBLIC_OWNER_EMAIL`; semua akun Google yang berhasil masuk diterima. Helper pemilik `lib/auth/owner.ts` dan tesnya dihapus.
- Mode Firebase kini membutuhkan empat env `NEXT_PUBLIC_FIREBASE_*`; `NEXT_PUBLIC_OWNER_EMAIL` tidak lagi dibaca. `.env.example`, `README.md`, `docs/CONTEXT.md`, dan `AGENTS.md` disesuaikan.
- Teks login, footer akun, pesan galat Firestore, dan pesan tanpa autentikasi tidak lagi menyebut akses khusus pemilik.

Verifikasi:

- `npm run lint`, `npx tsc --noEmit`, `npm run test` (15 file, 182 tes lulus), `npm run build` lulus.
- Rules terpasang di Firebase dikonfirmasi berisi `allow read, write: if request.auth != null;`.
- Diverifikasi pengguna pada 2026-12-27.
- Belum diverifikasi: login akun Google kedua di browser setelah build baru di-deploy ke Vercel. Perubahan kode belum di-push atau di-deploy ke Vercel.
- Catatan konflik: `docs/PRD.md` dan `docs/IMPLEMENTASI.md` masih menjelaskan akses khusus pemilik dan lima env; tidak diubah tanpa persetujuan pengguna.

## Berikutnya

Fase 8 (Issue #8): responsif, aksesibilitas, dan verifikasi rilis. Menunggu persetujuan eksplisit sebelum dikerjakan.
