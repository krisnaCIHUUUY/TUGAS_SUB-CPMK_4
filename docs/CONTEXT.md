# CONTEXT

Konteks domain dan keputusan teknis yang dipakai lintas fase. Sumber kebenaran produk tetap `PRD.md`; rencana eksekusi ada di `IMPLEMENTASI.md`.

## Glosarium

| Istilah | Makna |
|---|---|
| Proyek Keputusan | Wadah satu studi seleksi supplier beserta kriteria, supplier, dan nilainya. |
| Kriteria | Atribut penilaian supplier; punya `tipe` (`benefit`/`cost`) dan `bobot`. |
| Bobot (`bⱼ`) | Angka bebas > 0; bobot relatif `wⱼ = bⱼ / Σbⱼ` dipakai dalam perhitungan. |
| Supplier / Alternatif | Pihak yang dinilai; baris pada matriks keputusan (`alternatif[]` pada dokumen proyek). |
| Nilai (`xᵢⱼ`) | Angka ≥ 0 milik supplier untuk kriteria; kunci yang tidak ada berarti belum lengkap, bukan nol. |
| Mode Firebase | Login Google, data di Cloud Firestore, akses dibatasi email pemilik. |
| Mode Lokal | Tanpa konfigurasi Firebase; data di `localStorage`, login dilewati, banner peringatan kuning. |
| Repositori | Lapisan penyimpanan proyek di `lib/storage/` dengan kontrak sama untuk adaptor `localStorage` dan Firestore. |

## Keputusan arsitektur dan teknis

Keputusan yang diambil saat Fase 1–2 dan berlaku untuk fase berikutnya:

- **Dokumen proyek identik di kedua adaptor.** Bentuk `Proyek`: `id`, `nama`, `deskripsi`, `kriteria[]`, `alternatif[]`, `dibuatPada`, `diperbaruiPada`. Waktu disimpan sebagai string ISO 8601 (`Date#toISOString()`), bukan `Timestamp` Firestore, agar bentuk data sama persis antarmode.
- **Kontrak repositori sudah mendukung realtime.** `ProyekRepository` punya `langgananDaftar` dan `langgananProyek` dengan callback `onData` dan opsional `onError`; adaptor `localStorage` mengirim snapshot secara sinkron saat berlangganan dan setiap mutasi. Adaptor Firestore (Fase 6) tinggal memetakan snapshot listener ke kontrak yang sama tanpa mengubah pemanggil.
- **Penyimpanan lokal satu kunci.** Seluruh proyek disimpan sebagai satu array JSON pada kunci `spk-topsis:projects:v1`; kunci diberi namespace aplikasi. Daftar diurutkan `diperbaruiPada` menurun lalu `id` menaik. `simpan` mempertahankan `dibuatPada` dan menimpa `diperbaruiPada`. Data yang bukan JSON valid atau bukan array proyek ditolak dengan galat terkendali ("Data proyek di penyimpanan lokal rusak…").
- **Validasi data lokal masih dangkal.** `LocalStorageRepository` baru memeriksa bentuk luar proyek (`apakahProyek`); validasi mendalam kriteria/supplier/nilai dan aturan domain mengikuti fase terkait.
- **Mode ditentukan saat build.** `deteksiMode(env)` mengembalikan `"firebase"` hanya jika kelima `NEXT_PUBLIC_*` terisi non-spasi; selain itu `"lokal"`. `MODE_OPERASI` dibaca dari `process.env` di `lib/config/mode.ts` dan tidak berubah saat runtime. `getRepositori()` di `lib/storage/index.ts` masih melempar galat pada mode Firebase sampai adaptor Firestore dibuat di Fase 6.
- **Akses penyimpanan hanya lewat repositori.** Komponen UI memanggil `getRepositori()`; tidak ada komponen yang menyentuh `localStorage` langsung. Mode Lokal memakai banner kuning `LocalModeBanner` dan `ModeIndicator`.
- **Konfigurasi alat.** Vitest memakai `vitest.config.mts` (config ESM) dengan alias `@` ke root dan environment `jsdom`; skrip `typecheck` menjalankan `tsc --noEmit`. `next-env.d.ts` dan `*.tsbuildinfo` diabaikan git karena dihasilkan oleh Next.js/TypeScript.
- **Komponen UI klien.** Provider toast dan shell aplikasi berupa komponen klien di root layout; rute proyek membaca `id` dinamis lewat `useParams` dan berlangganan repositori agar siap untuk pembaruan realtime Firestore.
- **Tidak ada route API / Admin SDK.** Sesuai PRD §14, seluruh akses data dari klien melalui repositori; keamanan Firestore ditegakkan lewat Rules pada Fase 6.
- **Salinan kerja per proyek di provider.** `WorkspaceProvider` memegang `StateSalinanKerja` (`salinan`, `tersimpan`, `dirty`, `sedangMenyimpan`, `galatSimpan`) yang diubah lewat reducer murni `lib/domain/working-copy.ts`. Semua mutasi kriteria hanya mengubah salinan kerja; `Simpan Perubahan` memanggil `repo.simpan(salinan)` untuk menulis seluruh dokumen. Notifikasi langganan diabaikan selama `dirty` agar suntingan tidak tertimpa; perbandingan proyek kanonik mengabaikan urutan kunci `nilai`.
- **Validasi kriteria dan ringkasan bobot murni.** `lib/domain/kriteria.ts` menjadi satu-satunya jalur validasi dan tambah/ubah/hapus kriteria (termasuk pembersihan `nilai` supplier). `lib/domain/bobot.ts` menghitung `B` dan `wⱼ = bⱼ / B`: total di luar toleransi `0.0001` tetap dinormalkan dengan peringatan, sedangkan bila ada bobot tidak valid semua `bobotRelatif` bernilai `null`. Ringkasan UI memasukkan draf form aktif; untuk kriteria baru draf belum ditampilkan sampai kolom bobot mulai diisi.
- **Guard perubahan belum tersimpan.** `UnsavedChangesGuard` memasang `beforeunload` saat dirty dan mencegat klik tautan internal same-origin pada fase capture dokumen untuk menampilkan Dialog konfirmasi; tab ruang kerja memakai `button` sehingga tidak memicu peringatan. Batasan: tombol back/forward browser belum dicegat (ditandai komentar `shortcut:` di komponen) dan ditinjau ulang bila blocker router Next.js tersedia.
- **Sistem desain UI mengikuti PRD §8.** Tidak ada `DESIGN.md` terpisah; arah visual berasal dari PRD §8 dengan `antislop-ui` sebagai filter. Token warna di `@theme` `app/globals.css` terdiri dari netral hangat (`canvas`, `ink`, `ink-soft`, `rule`, `rule-strong`), aksen `plum`, status `sage` (benefit/sukses) dan `ochre` (cost), plus rose/amber untuk galat/peringatan. Tipografi memakai Plus Jakarta Sans lewat `next/font/google` (`--font-plus-jakarta`). Radius bertingkat (`rounded-xl` kartu/dialog, `rounded-lg` kontrol/panel, `rounded-md` badge), bayangan hanya untuk overlay (dialog, toast, sheet menu), dan aturan `cursor` serta `prefers-reduced-motion` berada di layer base `globals.css`. Tab ruang kerja memakai penomoran langkah `01/02/03` sebagai motif identitas alur.
- **Komponen UI bersama memegang perilaku aksesibilitas.** `Dialog`, sheet menu ponsel di `AppShell`, tab ruang kerja, dan `KonfirmasiDialog` mengelola focus trap, penutupan dengan Esc, dan pengembalian fokus; `ToastProvider` menyediakan live region global; semua kontrol interaktif memakai focus ring `plum-600` dan target sentuh minimal 44 px. Komponen layar baru pada fase berikutnya wajib memakai pola ini dan tidak menambah kit UI atau dependensi di luar stack terkunci.
