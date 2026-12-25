# Rencana Implementasi — SPK TOPSIS Seleksi Supplier Produk Kosmetik

> Sumber: `PRD.md`, `AGENTS.md`, dan Issue #1–#8 di GitHub.
> Dokumen ini adalah rencana eksekusi; tidak mengubah kontrak di `PRD.md`.

## Ringkasan urutan

| Fase | Cakupan | Issue | Blocker |
|---|---|---|---|
| 1 | Fondasi aplikasi + dasbor proyek Mode Lokal | #1 | — |
| 2 | Kriteria, bobot, ringkasan langsung, Simpan Perubahan | #2 | #1 |
| 3 | Supplier, matriks nilai, status kelengkapan | #3 | #2 |
| 4 | Mesin TOPSIS + tab Perhitungan & Ranking | #4 | #3 |
| 5 | Template dan impor XLSX | #5 | #3 |
| 6 | Login Google + Firestore khusus Pemilik | #6 | #1 |
| 7 | README setup Firebase/env/Vercel + `.env.example` | #7 | #6 |
| 8 | Responsif, aksesibilitas, verifikasi rilis | #8 | #2–#7 |

Fase 6 secara teknis bisa dimulai paralel setelah Fase 1, dan Fase 5 paralel dengan Fase 4 setelah Fase 3. Urutan pengerjaan yang disarankan tetap 1→8 agar tiap fase terverifikasi sebelum menambah lapisan baru.

## Prinsip arsitektur untuk semua fase

- Aplikasi dashboard klien Next.js App Router; tidak ada route API, Route Handler, Server Action, atau Firebase Admin SDK.
- Satu kontrak repositori di `lib/storage/` untuk proyek: daftar terurut, baca, buat, simpan dokumen utuh, hapus, plus langganan realtime agar adaptor Firestore tidak memaksa perubahan kontrak nanti.
- Bentuk dokumen proyek identik di `localStorage` dan Firestore. Waktu disimpan sebagai string ISO 8601 (`dibuatPada`, `diperbaruiPada`) agar tidak ada perbedaan tipe antaradaptor.
- Mode operasi ditentukan saat build dari kelima variabel `NEXT_PUBLIC_*`; tidak ada perpindahan mode saat runtime.
- Logika domain dan perhitungan murni dipisahkan dari React dan penyimpanan; UI hanya membaca hasil.
- Semua teks antarmuka, pesan, dialog, toast, dan README berbahasa Indonesia.

---

## Fase 1 — Fondasi aplikasi dan dasbor Proyek Keputusan (Mode Lokal)

**Goal:** Aplikasi berjalan dari nol dalam Mode Lokal, proyek dapat dikelola penuh, dan ruang kerja proyek menampilkan tiga tab kosong di atas fondasi penyimpanan yang siap dipakai Firestore.

**Fitur/tugas:**
1. Scaffold Next.js App Router, React, TypeScript strict, Tailwind CSS, ESLint, dan Vitest; tambahkan `lucide-react`; siapkan skrip `dev`, `build`, `lint`, `test`, `test:run`.
2. Buat deteksi mode build dari lima env; tanpa env lengkap aktifkan Mode Lokal dengan banner kuning menetap dan indikator mode di semua halaman.
3. Definisikan tipe domain `Proyek`, `Kriteria`, `Supplier`, `TipeKriteria` dengan nama field persis PRD §10, termasuk generator ID klien.
4. Definisikan kontrak repositori proyek dan adaptor `localStorage` dengan kunci bercakupan aplikasi; tidak ada seed.
5. Bangun kerangka dashboard: sidebar desktop yang menjadi menu atas/sheet di ponsel, area konten, tipe visual slate + aksen violet/plum.
6. Implementasikan dasbor `/`: daftar kartu terurut `diperbaruiPada` terbaru, jumlah kriteria/supplier, waktu `id-ID`, dialog buat/ubah proyek (nama wajib, deskripsi opsional), hapus dengan konfirmasi, state loading/empty/error + Coba Lagi.
7. Implementasikan rute `/proyek/[id]` dengan header proyek, tiga tab (Kriteria & Bobot, Alternatif & Nilai, Perhitungan & Ranking) berisi placeholder, serta layar "Proyek tidak ditemukan" dengan tautan kembali.
8. Buat komponen UI dasar yang dapat dipakai ulang: tombol, input, dialog aksesibel, badge, skeleton, kartu, toast/notifikasi.

**File/modul:** `package.json`, konfigurasi Next/TS/Tailwind/ESLint/Vitest, `.gitignore`; `app/layout.tsx`, `app/page.tsx`, `app/proyek/[id]/page.tsx`; `components/layout/AppShell`, `components/ui/*`; `lib/config/mode.ts`, `lib/domain/proyek.ts`, `lib/storage/types.ts`, `lib/storage/local-storage-repository.ts`, `lib/storage/index.ts`; tes `lib/config/mode.test.ts`, `lib/domain/proyek.test.ts`, `lib/storage/contract.ts`, `lib/storage/local-storage-repository.test.ts`.

**Dependensi/prasyarat:** Tidak ada. Stack mengikuti PRD §14.

**Perubahan database/API:** Tidak ada route API. Menetapkan bentuk dokumen proyek (tanpa kriteria/supplier terisi) dan kunci penyimpanan lokal; belum ada Firestore.

**Tes:**
- Deteksi mode: kelima env lengkap → Firebase; satu env hilang → Lokal.
- Validasi proyek: nama wajib, trim, deskripsi opsional.
- Kontrak repositori: buat/baca/ubah/hapus, urutan daftar, update `diperbaruiPada`, daftar awal kosong, data rusak di `localStorage` menghasilkan galat terkendali.
- `lint`, `tsc --noEmit`, tes, dan build lulus.

**Kriteria selesai:**
- Aplikasi berjalan tanpa env Firebase dengan banner dan indikator Mode Lokal.
- CRUD proyek dan konfirmasi hapus bekerja; data bertahan setelah refresh.
- Semua state wajib fase ini tampil; tidak ada overflow halaman pada 360 px.
- Rute proyek tak dikenal menampilkan layar tidak ditemukan.

---

## Fase 2 — Kriteria, bobot, ringkasan langsung, dan Simpan Perubahan

**Goal:** Pengguna dapat mengelola kriteria dan bobot dalam salinan kerja proyek, melihat ringkasan bobot langsung, dan menyimpan seluruh perubahan lewat tombol global.

**Fitur/tugas:**
1. Bangun state salinan kerja ruang kerja (provider/reducer/hook) dengan baseline proyek tersimpan, status `dirty`, dan aksi mutasi.
2. Validasi domain kriteria: nama wajib dan unik case-insensitive setelah trim; tipe hanya `benefit`/`cost`; bobot finite > 0.
3. Buat fungsi murni ringkasan bobot: total `B = Σb`, bobot relatif `w = b / B`, peringatan bila `|B − 1| > 0.0001`; bila ada bobot tidak valid, tandai tidak valid dan jangan menormalkan.
4. Implementasikan tab Kriteria & Bobot: daftar/tabel, tambah, ubah, hapus dengan konfirmasi yang menyebut jumlah supplier terdampak; hapus kriteria membersihkan nilai `kriteriaId` dari semua `alternatif` (meski UI supplier belum ada).
5. Pertahankan ID kriteria saat nama/tipe/bobot diubah.
6. Tambahkan form input dengan pesan inline dan ringkasan bobot live saat mengetik.
7. Pasang tombol **Simpan Perubahan** global di header proyek: simpan dokumen utuh, perbarui `diperbaruiPada`, toast sukses/gagal, status belum tersimpan, pertahankan salinan kerja saat gagal, dan opsi coba lagi.
8. Implementasikan peringatan meninggalkan ruang kerja: `beforeunload` dan intersepsi navigasi internal saat dirty; berpindah tab internal tidak memicu peringatan.

**File/modul:** `lib/domain/kriteria.ts`, `lib/domain/bobot.ts`, `lib/domain/working-copy.ts`; `components/workspace/WorkspaceProvider`, `WorkspaceHeader`, `CriteriaTab`, `CriteriaForm`, `WeightSummary`, `UnsavedChangesGuard`, `components/ui/ToastProvider`; `app/proyek/[id]/page.tsx`; tes `kriteria.test.ts`, `bobot.test.ts`, `working-copy.test.ts`.

**Dependensi/prasyarat:** Fase 1 selesai.

**Perubahan database/API:** Tidak ada API. Dokumen proyek kini menyimpan array `kriteria`; penghapusan kriteria mengubah kunci `nilai` di `alternatif`. Tidak ada migrasi skema.

**Tes:**
- Validasi nama kosong/duplikat, tipe tidak valid, bobot nol/negatif/NaN/teks.
- Ringkasan bobot: total ≠ 1 tetap menormalkan + peringatan; bobot tidak valid tidak dinormalisasi.
- Penghapusan kriteria membersihkan nilai dari semua supplier; ID kriteria tetap saat diubah.
- Reducer/hook: mutasi menandai dirty, simpan sukses membersihkan dirty, simpan gagal mempertahankan working copy.
- `lint`, `tsc`, tes, build lulus.

**Kriteria selesai:**
- Kriteria dapat ditambah/diubah/dihapus dengan validasi inline.
- Ringkasan total dan bobot relatif berubah langsung; peringatan dan penanganan nilai tidak valid sesuai PRD.
- Simpan Perubahan atomik, data bertahan setelah refresh, dan peringatan belum tersimpan bekerja.

---

## Fase 3 — Supplier, matriks nilai, dan status kelengkapan

**Goal:** Pengguna dapat mengelola supplier dan mengisi seluruh nilai pada matriks kriteria × supplier tanpa pernah menganggap sel kosong sebagai nol.

**Fitur/tugas:**
1. Validasi domain supplier: nama wajib dan unik case-insensitive setelah trim; tambah, ganti nama, hapus dengan konfirmasi.
2. Aturan nilai: angka finite ≥ 0; sel kosong berarti kunci tidak ada di `nilai`; input teks/negatif ditolak inline dan tidak masuk salinan kerja; simpan diblokir selama ada input sel tidak valid.
3. Buat helper kelengkapan: "Lengkap" atau "Belum lengkap (k sel)" per supplier; kriteria baru otomatis membuat supplier lama belum lengkap.
4. Implementasikan tab Alternatif & Nilai: daftar supplier, tombol tambah supplier, tabel matriks dengan header nama/tipe/bobot kriteria, badge benefit/cost, status kelengkapan per supplier.
5. Implementasikan navigasi keyboard sel (Tab, Shift+Tab, panah, Enter) dan wadah gulir horizontal untuk tabel lebar.
6. Tangani state kosong: belum ada kriteria → arahkan ke tab Kriteria & Bobot; belum ada supplier → ajakan menambah.
7. Ganti placeholder tab Perhitungan & Ranking dengan empty state prasyarat (checklist kekurangan + tombol ke tab terkait) tanpa ranking parsial.

**File/modul:** `lib/domain/supplier.ts`, `lib/domain/nilai.ts`, `lib/domain/kelengkapan.ts`; `components/workspace/AlternatifTab`, `SupplierList`, `ValueMatrix`, `ValueCell`, `CompletenessBadge`, `PrerequisitesChecklist`, `PerhitunganTab`; tes domain terkait.

**Dependensi/prasyarat:** Fase 2 selesai (salinan kerja, validasi, Simpan Perubahan).

**Perubahan database/API:** Tidak ada API. Array `alternatif` mulai terisi dengan `{ id, nama, nilai }`; nilai disimpan per `kriteriaId`. Tidak ada migrasi.

**Tes:**
- Validasi nama supplier dan nilai.
- Perhitungan kelengkapan, termasuk kriteria baru tanpa nilai.
- Cascade tambah/hapus kriteria terhadap nilai supplier.
- Helper navigasi keyboard atau logika perpindahan sel (jika dipisah murni).
- `lint`, `tsc`, tes, build lulus.

**Kriteria selesai:**
- CRUD supplier dan pengisian matriks bekerja; sel kosong terlihat "belum diisi" dan tidak pernah menjadi 0.
- Status kelengkapan akurat setelah tambah/hapus kriteria.
- Perubahan bertahan setelah refresh lewat Simpan Perubahan; state kosong dan prasyarat tampil.

---

## Fase 4 — Mesin TOPSIS 8 langkah dan tab Perhitungan & Ranking

**Goal:** Data lengkap menghasilkan perhitungan TOPSIS yang transparan dan dapat diverifikasi sampai 4 desimal, sedangkan data belum lengkap tidak menghasilkan ranking parsial.

**Fitur/tugas:**
1. Buat mesin murni `lib/topsis/` yang menerima proyek dan mengembalikan prasyarat, peringatan, tabel tiap langkah, substitusi angka, serta ranking.
2. Implementasikan 8 langkah: bobot relatif, matriks keputusan X, normalisasi R, matriks berbobot Y, A⁺/A⁻, jarak D⁺/D⁻, nilai preferensi V, ranking.
3. Tangani kasus tepi: total bobot ≠ 1 (tetap normalisasi + peringatan), kolom nol (`r = 0` + peringatan menyebut kriteria), `D⁺ + D⁻ = 0` (`V = 0` + catatan), nilai V sama persis memakai peringkat kompetisi (1, 1, 3) dan urutan tampil nama menaik.
4. Buat formatter angka tampilan 4 desimal dengan titik desimal tanpa pemisah ribuan; perhitungan tetap presisi penuh.
5. Bangun tab Perhitungan & Ranking: ringkasan ranking di atas, 8 kartu langkah buka-tutup yang awalnya tertutup, `aria-expanded`, tiap kartu memuat tabel, rumus, dan substitusi angka per sel/baris.
6. Tampilkan banner "Perhitungan memakai perubahan yang belum disimpan" saat salinan kerja berbeda dari versi tersimpan; hasil mengikuti salinan kerja secara langsung.
7. Tampilkan checklist prasyarat dan tombol navigasi ke tab terkait saat data belum lengkap/tanpa kriteria/tanpa supplier.

**File/modul:** `lib/topsis/types.ts`, `lib/topsis/engine.ts`, `lib/topsis/index.ts`, `lib/format/angka.ts`; `components/perhitungan/PerhitunganTab`, `RankingSummary`, `StepAccordion`, `StepTable`, `PrerequisitesChecklist`; tes `lib/topsis/engine.test.ts`, `lib/format/angka.test.ts`.

**Dependensi/prasyarat:** Fase 3 selesai.

**Perubahan database/API:** Tidak ada. Perhitungan murni di klien dan tidak menulis data.

**Tes:**
- Contoh acuan manual campuran benefit/cost: seluruh tabel, A⁺/A⁻, D⁺/D⁻, V, dan ranking cocok sampai 4 desimal.
- Semua kasus tepi PRD §15 dan kelengkapan prasyarat.
- Formatter 4 desimal dan titik desimal.
- Ukur performa 50 supplier × 20 kriteria (target < 100 ms) tanpa menjadikan CI rapuh.
- `lint`, `tsc`, tes, build lulus.

**Kriteria selesai:**
- Ranking akhir dan 8 kartu langkah tampil lengkap dengan tabel, rumus, dan substitusi angka.
- Semua peringatan dan kasus tepi tampil; data belum lengkap tidak pernah menampilkan ranking parsial.
- Banner perubahan belum tersimpan bekerja.

---

## Fase 5 — Template dan impor XLSX

**Goal:** Pengguna dapat mengunduh template dan mengimpor file `.xlsx` dengan validasi per sel, pratinjau perubahan, dan penerapan yang menyimpan langsung ke penyimpanan aktif.

**Fitur/tugas:**
1. Tambahkan dependensi SheetJS `xlsx`.
2. Pisahkan pipeline murni: parsing baris worksheet → validasi per sel → rencana impor/pratinjau → proyek hasil terapan; pembacaan/penulisan workbook hanya di adaptor tipis SheetJS.
3. Implementasikan unduhan template `.xlsx` satu sheet sesuai kontrak: baris 1 nama kriteria, baris 2 tipe, baris 3 bobot, baris 4+ nama supplier di kolom A dan nilai di kolom B dst, dengan contoh kriteria dan dua supplier contoh.
4. Implementasikan validasi: hanya `.xlsx`; hanya sheet pertama; kolom A baris 1–3 diabaikan; baris supplier kosong di akhir diabaikan; minimal satu kriteria; nama kriteria/supplier wajib dan unik case-insensitive; tipe valid; bobot > 0; nilai numerik ≥ 0 (angka atau teks angka); data di luar area kriteria ditolak; kesalahan menyebut referensi sel.
5. Implementasikan pratinjau: kriteria ditambah/diperbarui/dihapus beserta nilai yang ikut terhapus, supplier ditambah/diperbarui/dibiarkan, dan supplier yang menjadi belum lengkap.
6. Terapkan aturan impor: kriteria file menggantikan daftar kriteria proyek, ID dipertahankan untuk nama sama, ID baru untuk kriteria baru, kriteria yang tidak ada dihapus beserta nilainya; supplier senama mempertahankan ID dan nama proyek serta nilainya diganti, supplier baru ditambah, supplier lain dibiarkan.
7. Dialog impor bertahap: pilih file → loading → daftar kesalahan (impor tidak dapat diterapkan) atau pratinjau → konfirmasi. Bila ada suntingan belum tersimpan, jelaskan akan dibuang; setelah disetujui, terapkan dan simpan langsung ke repositori, lalu jadikan hasil impor salinan kerja bersih. Tangani kegagalan simpan tanpa kehilangan data.
8. Pastikan file rusak/bukan `.xlsx`/tanpa sheet menampilkan pesan jelas tanpa mengubah data.

**File/modul:** `package.json`; `lib/xlsx/types.ts`, `lib/xlsx/template.ts`, `lib/xlsx/read.ts`, `lib/xlsx/validate.ts`, `lib/xlsx/plan.ts`, `lib/xlsx/apply.ts`; `components/xlsx/ImportDialog`, `components/workspace/XlsxActions`; tes `lib/xlsx/*.test.ts` dengan fixture.

**Dependensi/prasyarat:** Fase 3 selesai.

**Perubahan database/API:** Tidak ada API. Penerapan impor menulis dokumen proyek utuh (kriteria dan/atau alternatif berubah) langsung lewat repositori.

**Tes:**
- Validasi semua aturan dan kesalahan per sel, termasuk nama ganda/kosong, tipe salah, bobot ≤ 0, nilai negatif/teks, kolom tanpa header, file tanpa kriteria.
- Skenario impor: tambah/ubah/hapus kriteria, supplier baru, supplier senama, supplier dibiarkan, supplier menjadi belum lengkap.
- Pencocokan nama trim/case-insensitive.
- Round-trip template hasil unduhan dapat diimpor kembali tanpa kesalahan.
- File rusak/bukan `.xlsx`/tanpa sheet ditolak tanpa mutasi.
- `lint`, `tsc`, tes, build lulus.

**Kriteria selesai:**
- Template terunduh sesuai kontrak dan round-trip.
- Impor valid menampilkan pratinjau lalu menyimpan langsung; impor tidak valid tidak mengubah data.
- Dialog konfirmasi membuang suntingan belum tersimpan dan hasil impor bertahan setelah refresh.

---

## Fase 6 — Login Google dan penyimpanan Cloud Firestore khusus Pemilik

**Goal:** Dengan kelima env terisi, aplikasi beralih ke Mode Firebase: hanya akun pemilik yang bisa masuk dan seluruh data tersimpan realtime di Firestore, tanpa regresi Mode Lokal.

**Fitur/tugas:**
1. Buat inisialisasi Firebase Web SDK yang hanya aktif di Mode Firebase, termasuk penanganan env tidak lengkap yang aman.
2. Implementasikan AuthProvider/RouteGuard: state loading sesi, redirect ke `/login` untuk rute terlindungi, dan `/login` mengarahkan pengguna yang sudah masuk ke dasbor.
3. Bangun halaman login dengan tombol "Masuk dengan Google", tombol nonaktif saat proses, penanganan popup diblokir/jaringan gagal, dan pesan penolakan akun bukan pemilik.
4. Setelah login, periksa email (case-insensitive) terhadap `NEXT_PUBLIC_OWNER_EMAIL`; akun lain langsung `signOut` dan menampilkan pesan penolakan.
5. Tambahkan tombol Keluar dan pastikan sesi bertahan setelah refresh.
6. Buat adaptor Firestore yang memenuhi kontrak repositori: koleksi `projects`, dokumen `projects/{projectId}`, langganan realtime untuk daftar/proyek, penulisan dokumen utuh, hapus, pemetaan galat permission/network.
7. Pastikan penyimpanan dipilih dari mode build; Mode Lokal tidak berubah dan tidak termigrasi otomatis.
8. Buat `firestore.rules` yang hanya mengizinkan baca/tulis bila token autentikasi ada dan email token sama dengan email pemilik (placeholder jelas harus diganti), menolak semua akses lain.

**File/modul:** `lib/firebase/client.ts`, `lib/firebase/auth.ts`, `lib/auth/owner.ts`; `lib/storage/firestore-repository.ts`, `lib/storage/index.ts`; `components/auth/AuthProvider`, `RouteGuard`, `LoginForm`; `app/login/page.tsx`, `app/layout.tsx`, `AppShell`; `firestore.rules`; tes `lib/auth/owner.test.ts`, `lib/storage/firestore-repository.test.ts` (emulator bila tersedia), perluasan tes mode.

**Dependensi/prasyarat:** Fase 1 selesai; idealnya setelah Fase 2–5 agar seluruh fitur proyek langsung berjalan di atas adaptor Firebase. Membutuhkan proyek Firebase milik pemilik untuk verifikasi login/Firestore; bila belum tersedia, verifikasi otomatis memakai kontrak bersama dan daftar periksa manual terdokumentasi.

**Perubahan database/API:** Tidak ada API. Menambah koleksi Firestore `projects` dan aturan keamanan; bentuk dokumen tetap sama dengan Mode Lokal.

**Tes:**
- Deteksi mode tetap benar untuk semua kombinasi env.
- Pencocokan email pemilik case-insensitive.
- Kontrak repositori dijalankan terhadap adaptor `localStorage`; terhadap Firestore melalui emulator bila tersedia, atau daftar periksa manual.
- Verifikasi Rules: tanpa token ditolak, email lain ditolak, email pemilik diizinkan.
- `lint`, `tsc`, tes, build lulus; uji manual login pemilik, penolakan akun lain, logout, dan persistensi sesi.

**Kriteria selesai:**
- Mode Firebase hanya aktif bila kelima env lengkap; Mode Lokal tetap berfungsi penuh.
- Hanya email pemilik yang bisa membaca/menulis data; akun lain langsung dikeluarkan.
- Proyek, kriteria, supplier, dan nilai tercatat realtime dari Firestore dan bertahan setelah refresh/perangkat lain.
- Rules tersedia dan terverifikasi.

---

## Fase 7 — Panduan setup Firebase, environment, dan deploy Vercel

**Goal:** Pemilik dapat menyiapkan dan men-deploy aplikasi dari nol hanya dengan mengikuti README berbahasa Indonesia.

**Fitur/tugas:**
1. Buat `.env.example` berisi lima nama variabel dengan placeholder tanpa nilai rahasia.
2. Lengkapi `.gitignore` untuk `.env*` (kecuali `.env.example`), build output, dan artefak lokal.
3. Tulis README berurutan: prasyarat, Mode Lokal, membuat proyek dan aplikasi web Firebase, mengaktifkan Google provider, authorized domains (localhost dan domain Vercel), membuat Firestore, memasang Rules dengan email pemilik, mengisi env lokal, menjalankan aplikasi, membuat repo GitHub privat, impor ke Vercel, mengisi env Vercel, deploy, login pemilik.
4. Jelaskan bahwa email di Rules harus sama dengan `NEXT_PUBLIC_OWNER_EMAIL` dan perubahan env memerlukan build/deploy ulang.
5. Tambahkan troubleshooting: akun bukan pemilik ditolak, Mode Lokal aktif tanpa disengaja, popup diblokir, domain belum terotorisasi.
6. Pastikan semua perintah, nama menu, dan nama variabel cocok dengan aplikasi aktual; tidak ada wizard Firebase di dalam aplikasi.

**File/modul:** `README.md`, `.env.example`, `.gitignore`.

**Dependensi/prasyarat:** Fase 6 selesai.

**Perubahan database/API:** Tidak ada.

**Tes:**
- Ikuti langkah Mode Lokal dari README pada checkout bersih dan pastikan aplikasi berjalan.
- Periksa `.env.example` hanya berisi nama variabel dan placeholder.
- Pastikan `git status` tidak pernah menampilkan berkas env asli.
- Verifikasi perintah/skrip di README sesuai `package.json`.

**Kriteria selesai:**
- README lengkap, berurutan, berbahasa Indonesia, dan dapat diikuti untuk setup Firebase hingga deploy Vercel.
- Berkas env asli tidak terlacak git; contoh env dan troubleshooting tersedia.

---

## Fase 8 — Penyempurnaan responsif, aksesibilitas, dan verifikasi rilis

**Goal:** Seluruh aplikasi layak rilis dan memenuhi success criteria PRD §13 pada kedua mode operasi.

**Fitur/tugas:**
1. Audit semua layar (Login, Dasbor, Ruang Kerja, dialog impor, Perhitungan) pada 360 px, 768 px, dan 1280 px; perbaiki overflow halaman, sidebar/menu ponsel, gulir tabel matriks, dan target sentuh ≥ 44 px.
2. Audit aksesibilitas: label semua input, fokus keyboard terlihat, dialog mengunci/mengembalikan fokus dan dapat ditutup Esc, akordeon memakai `aria-expanded`, header tabel semantik, `aria-live` untuk toast/error, kontras WCAG AA.
3. Konsistenkan state loading, kosong, dan galat di semua layar sesuai PRD §12.
4. Jalankan `lint`, `tsc --noEmit`, seluruh tes unit, dan build produksi; perbaiki semua temuan.
5. Selesaikan daftar periksa manual Mode Lokal: buat proyek → kriteria & bobot → supplier & nilai → perhitungan & ranking → impor XLSX → simpan → refresh → hapus.
6. Selesaikan daftar periksa manual Mode Firebase: login pemilik, penolakan akun lain, baca/tulis Firestore, logout; dokumentasikan bagian yang belum dapat diverifikasi bila kredensial belum tersedia.
7. Sanity check performa TOPSIS 50 × 20 dan pastikan tidak ada temuan kritis/berat yang tersisa.

**File/modul:** `app/globals.css`, komponen UI bersama, seluruh komponen layar dan dialog; tidak ada penambahan dependensi pengujian baru.

**Dependensi/prasyarat:** Fase 2–7 selesai.

**Perubahan database/API:** Tidak ada.

**Tes:**
- Seluruh tes unit, `lint`, `tsc --noEmit`, dan build produksi lulus.
- Daftar periksa manual Mode Lokal dan Mode Firebase selesai atau terdokumentasi.
- Pemeriksaan visual/responsif dan keyboard di tiga lebar layar.

**Kriteria selesai:**
- Semua checklist success criteria PRD §13 terpenuhi.
- Tidak ada overflow halaman, pelanggaran aksesibilitas berat, atau regresi pada kedua mode.

---

**Tugas pertama yang direkomendasikan:** Mulai **Issue #1** dengan menyiapkan scaffold Next.js App Router + TypeScript strict + Tailwind + Vitest, lalu membangun `lib/config/mode.ts`, tipe domain proyek, kontrak repositori, adaptor `localStorage`, dan tes dasar untuk deteksi mode serta repositori sebelum menyentuh UI dasbor.
