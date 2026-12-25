# PRD — SPK TOPSIS Seleksi Supplier Produk Kosmetik

> Status: **Draf untuk persetujuan** · Versi 1.0 · 25 Desember 2026
> Dokumen ini adalah sumber kebenaran untuk implementasi. Asumsi dan keputusan yang perlu disetujui ada di Bagian 16.

## 1. Problem Statement

Pemilik usaha produk kosmetik harus memilih supplier berdasarkan banyak kriteria berbobot (harga, kualitas, pengiriman, dan lain-lain). Perbandingan manual di spreadsheet lambat, rawan salah, sulit dipertanggungjawabkan langkah demi langkah, dan datanya mudah tercecer. Belum ada alat khusus satu pengguna untuk mengelola beberapa proyek keputusan, menghitung TOPSIS secara transparan, mengimpor data Excel, dan menyimpan datanya secara terpusat.

## 2. Value Proposition

- **Transparan dan dapat diaudit** — setiap langkah TOPSIS tampil sebagai tabel, rumus, dan substitusi angka yang bisa dibuka-tutup, bukan hanya hasil akhir.
- **Terstruktur** — banyak proyek keputusan; tiap proyek punya kriteria, bobot, tipe benefit/cost, supplier, dan nilai sendiri.
- **Cepat dimulai** — impor data awal dari satu file `.xlsx` dengan pratinjau dan validasi per sel; template dapat diunduh dari aplikasi.
- **Tersimpan aman** — data di Cloud Firestore; hanya akun Google dengan email pemilik yang bisa membaca dan menulis.
- **Tidak terkunci pada Firebase** — tanpa konfigurasi Firebase, aplikasi tetap berjalan penuh dalam mode lokal (`localStorage`) dengan peringatan yang jelas.
- **Ringan dan rapi** — dashboard admin berbahasa Indonesia yang responsif di ponsel, tablet, dan desktop.

## 3. Target Users

- **Pemilik (satu-satunya peran)** — satu orang yang menganalisis dan memutuskan supplier; masuk memakai akun Google yang emailnya ditetapkan sebagai pemilik.
- **Bukan target** — tim multi-pengguna, kolaborasi berbagi peran, pengunjung publik, atau organisasi dengan banyak pemilik data.

## 4. Core User Journeys

1. **Masuk pertama kali (mode Firebase)** — pemilik mengikuti README untuk menyiapkan Firebase, mengisi email pemilik dan variabel lingkungan, lalu masuk dengan Google. Akun lain ditolak dan dikeluarkan. Di mode lokal (variabel lingkungan belum diisi), login dilewati dan banner peringatan tampil.
2. **Menyusun proyek lalu menghitung** — buat proyek → tambah kriteria (nama, tipe, bobot) → isi nilai supplier di tabel matriks → simpan → buka tab Perhitungan & Ranking → perluas langkah-langkah → lihat ranking akhir.
3. **Impor Excel** — unduh template → isi satu sheet → unggah → periksa pratinjau dan daftar kesalahan → terapkan → lengkapi supplier yang tertandai belum lengkap → hitung.
4. **Mengubah data** — ubah kriteria/bobot/nilai, hapus kriteria (nilainya ikut terhapus), hapus supplier, atau hapus proyek; semuanya memakai konfirmasi bila menghapus.

## 5. User Stories

**Akses dan mode**

1. Sebagai pemilik, saya ingin masuk dengan akun Google saya agar hanya saya yang dapat membuka data keputusan.
2. Sebagai pemilik, saya ingin akun Google selain email pemilik ditolak dan dikeluarkan agar data tidak bisa diakses orang lain.
3. Sebagai pemilik, saya ingin sesi login bertahan setelah refresh dan bisa keluar lewat tombol Keluar.
4. Sebagai pengguna mode lokal, saya ingin aplikasi tetap berfungsi penuh tanpa konfigurasi Firebase agar bisa mencoba atau bekerja sebelum Firebase siap.
5. Sebagai pengguna mode lokal, saya ingin melihat banner peringatan yang menetap bahwa data hanya tersimpan di browser ini.
6. Sebagai pengguna, saya ingin melihat indikator mode (Firebase/Lokal) agar tahu ke mana data saya tersimpan.

**Proyek keputusan**

7. Sebagai pemilik, saya ingin melihat daftar proyek terurut dari yang terakhir diubah, lengkap dengan jumlah kriteria/supplier dan waktunya.
8. Sebagai pemilik, saya ingin membuat proyek baru dengan nama wajib dan deskripsi opsional.
9. Sebagai pemilik, saya ingin mengubah nama dan deskripsi proyek.
10. Sebagai pemilik, saya ingin menghapus proyek hanya setelah konfirmasi eksplisit.
11. Sebagai pemilik, saya ingin melihat empty state dengan ajakan membuat proyek pertama saat belum ada proyek.
12. Sebagai pemilik, saya ingin membuka proyek lalu berpindah antara tab Kriteria & Bobot, Alternatif & Nilai, dan Perhitungan & Ranking.

**Kriteria dan bobot**

13. Sebagai pemilik, saya ingin menambah kriteria dengan nama, tipe benefit/cost, dan bobot.
14. Sebagai pemilik, saya ingin mengubah kriteria tanpa kehilangan nilai supplier yang sudah diisi.
15. Sebagai pemilik, saya ingin menghapus kriteria hanya setelah diberi tahu bahwa nilai kolomnya pada semua supplier ikut terhapus.
16. Sebagai pemilik, saya ingin melihat tipe benefit dan cost dengan label yang jelas.
17. Sebagai pemilik, saya ingin melihat total bobot dan bobot relatif tiap kriteria secara langsung saat mengetik.
18. Sebagai pemilik, saya ingin mendapat peringatan bila total bobot belum 1, tetapi perhitungan tetap memakai bobot relatif w/Σw.
19. Sebagai pemilik, saya ingin pesan kesalahan yang jelas bila nama kriteria kosong/duplikat, tipe tidak valid, atau bobot bukan angka > 0.

**Supplier dan nilai**

20. Sebagai pemilik, saya ingin menambah supplier dengan nama unik.
21. Sebagai pemilik, saya ingin mengganti nama atau menghapus supplier dengan konfirmasi.
22. Sebagai pemilik, saya ingin mengisi nilai semua supplier dalam tabel matriks kriteria × supplier dengan nyaman (Tab/Enter/panah).
23. Sebagai pemilik, saya ingin hanya bisa memasukkan angka ≥ 0; sel kosong ditandai belum lengkap dan tidak dianggap 0.
24. Sebagai pemilik, saya ingin melihat status kelengkapan tiap supplier.
25. Sebagai pemilik, saya ingin supplier lama otomatis ditandai belum lengkap ketika ada kriteria baru, lalu bisa mengisinya.
26. Sebagai pemilik, saya ingin menyimpan semua perubahan proyek lewat tombol Simpan Perubahan yang menunjukkan status belum tersimpan serta hasil sukses/gagal.
27. Sebagai pemilik, saya ingin mendapat peringatan sebelum meninggalkan halaman bila perubahan belum disimpan.

**Perhitungan TOPSIS dan ranking**

28. Sebagai pemilik, saya ingin melihat ranking akhir yang ringkas di bagian atas tab Perhitungan saat data lengkap.
29. Sebagai pemilik, saya ingin membuka/menutup setiap langkah perhitungan; tiap langkah berisi tabel, rumus, dan substitusi angka.
30. Sebagai pemilik, saya ingin melihat urutan bobot relatif, matriks keputusan, normalisasi vektor, matriks berbobot, A⁺/A⁻, D⁺/D⁻, Vᵢ, dan ranking.
31. Sebagai pemilik, saya ingin substitusi angka tiap sel/baris tampil agar bisa memeriksa perhitungan dengan mudah.
32. Sebagai pemilik, saya ingin peringatan kolom nol (r = 0) dan penanganan V = 0 bila D⁺ + D⁻ = 0.
33. Sebagai pemilik, saya ingin supplier dengan nilai V sama persis menempati peringkat yang sama.
34. Sebagai pemilik, saya tidak ingin melihat ranking parsial saat data belum lengkap; aplikasi menunjukkan apa yang perlu dilengkapi.
35. Sebagai pemilik, saya ingin perhitungan mengikuti data yang sedang dikerjakan, dengan banner bila perubahan belum disimpan.
36. Sebagai pemilik, saya ingin semua angka tampil konsisten 4 desimal dengan titik desimal.

**Impor XLSX**

37. Sebagai pemilik, saya ingin mengunduh template `.xlsx` satu sheet agar formatnya jelas.
38. Sebagai pemilik, saya ingin mengunggah file `.xlsx` dan mendapat daftar kesalahan per sel bila ada yang tidak valid; impor tidak diterapkan bila ada kesalahan.
39. Sebagai pemilik, saya ingin melihat pratinjau kriteria yang ditambah/diperbarui/dihapus, supplier yang ditambah/diperbarui/dibiarkan, dan supplier yang menjadi belum lengkap sebelum menerapkan.
40. Sebagai pemilik, saya ingin impor mengganti daftar kriteria proyek dengan kriteria file, menambah supplier baru, memperbarui nilai supplier yang namanya sudah ada, dan membiarkan supplier lain.
41. Sebagai pemilik, saya ingin dikonfirmasi bahwa perubahan yang belum disimpan akan dibuang sebelum impor diterapkan.
42. Sebagai pemilik, saya ingin pesan jelas bila file rusak/bukan `.xlsx` dan data tidak berubah.

**Panduan dan kualitas**

43. Sebagai pemilik, saya ingin README berbahasa Indonesia untuk menyiapkan Firebase, Firestore Rules, GitHub privat, dan Vercel.
44. Sebagai pengguna, saya ingin antarmuka berbahasa Indonesia, responsif, dan dapat dioperasikan dengan keyboard.
45. Sebagai pengguna, saya ingin pesan loading, kosong, dan galat yang jelas di setiap layar.

## 6. Features and Functional Requirements

### F-01 Mode operasi dan autentikasi

- **Mode Firebase** aktif hanya bila kelima variabel lingkungan tersedia: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, dan `NEXT_PUBLIC_OWNER_EMAIL`.
- Di mode Firebase, pengguna masuk lewat Google Sign-In. Hanya email yang sama dengan email pemilik (tanpa peduli huruf besar-kecil) yang diterima. Akun lain langsung dikeluarkan dan melihat pesan penolakan. Semua rute aplikasi terlindungi; pengguna yang belum masuk diarahkan ke halaman login. Tersedia tombol Keluar.
- **Mode lokal** aktif otomatis bila konfigurasi Firebase belum lengkap: login dilewati, data disimpan di `localStorage` browser, dan banner peringatan kuning tampil menetap di setiap halaman.
- Indikator mode selalu terlihat (Firebase atau Mode Lokal). Mode ditentukan saat build; mengubah variabel lingkungan di Vercel perlu build/deploy ulang.
- Email di aplikasi dan email di Firestore Rules harus sama; README menjelaskan hal ini.

### F-02 Proyek Keputusan

- Setiap proyek punya `nama` (wajib), `deskripsi` (opsional), daftar kriteria, daftar supplier, waktu dibuat, dan waktu diubah.
- Daftar proyek diurutkan dari `diperbaruiPada` terbaru, menampilkan jumlah kriteria, jumlah supplier, dan waktu perubahan dalam format Indonesia.
- Operasi: buat, buka, ubah nama/deskripsi, hapus (dialog konfirmasi). Proyek yang tidak ditemukan menampilkan layar "Proyek tidak ditemukan" dengan tautan kembali ke dasbor.

### F-03 Kriteria dan bobot

- Kriteria memiliki `nama`, `tipe` (`benefit` atau `cost`), dan `bobot`. Nama wajib, unik dalam proyek setelah trim dan case-insensitive. Tipe hanya dua nilai itu. Bobot harus angka hingga (finite) > 0.
- Tambah, ubah, dan hapus kriteria. Mengubah nama/tipe/bobot tidak mengubah `id` kriteria sehingga nilai supplier tetap terhubung. Menghapus kriteria menghapus nilai kriteria itu dari semua supplier setelah konfirmasi yang menyebut jumlah supplier terdampak.
- Ringkasan bobot tampil langsung saat mengetik: total `B = Σbⱼ` dan bobot relatif `wⱼ = bⱼ / B` tiap kriteria. Jika `|B − 1| > 0.0001`, tampil peringatan bahwa total belum 1; perhitungan tetap memakai bobot relatif. Bila ada bobot tidak valid, ringkasan menandai nilai tidak valid dan tidak menormalkan.
- Proyek boleh sementara memiliki nol kriteria (misalnya setelah proyek baru dibuat atau kriteria terakhir dihapus). Perhitungan mensyaratkan minimal satu kriteria.

### F-04 Supplier dan nilai

- Supplier memiliki `nama` (wajib, unik setelah trim dan case-insensitive) dan `nilai` per kriteria. Tambah, ubah nama, dan hapus (konfirmasi).
- Nilai diisi pada tabel matriks: baris = supplier, kolom = kriteria, header kolom menampilkan nama, tipe, dan bobot kriteria. Navigasi keyboard antar sel (Tab, Shift+Tab, panah, Enter).
- Nilai hanya angka hingga ≥ 0. Sel kosong diperbolehkan selama penyuntingan, ditandai "belum diisi", dan tidak pernah dianggap 0. Teks/angka negatif ditolak dengan pesan di sel.
- Status kelengkapan per supplier: "Lengkap" atau "Belum lengkap (k sel)". Menambah kriteria membuat semua supplier lama belum lengkap untuk kriteria itu. Perhitungan hanya tersedia bila minimal satu kriteria, minimal satu supplier, dan semua nilai supplier lengkap.

### F-05 Perhitungan TOPSIS

**Prasyarat.** Bila prasyarat belum terpenuhi, tab Perhitungan menampilkan daftar kekurangan (belum ada kriteria, belum ada supplier, sel yang belum diisi) dengan tombol menuju tab terkait; tidak ada ranking parsial.

**Notasi.** m supplier (i = 1..m), n kriteria (j = 1..n), nilai `xᵢⱼ`, bobot mentah `bⱼ`, `B = Σbⱼ`, bobot relatif `wⱼ = bⱼ / B`.

**Langkah (setiap langkah berupa kartu buka-tutup berisi tabel, rumus, dan substitusi angka):**

1. **Bobot relatif** — tabel `bⱼ`, `wⱼ`, total `B`, dan peringatan bila `|B − 1| > 0.0001`.
2. **Matriks keputusan X** — tabel `xᵢⱼ`; baris supplier, kolom kriteria berlabel tipe dan bobot.
3. **Normalisasi vektor R** — `rᵢⱼ = xᵢⱼ / √(Σᵢ xᵢⱼ²)`. Bila penyebut kolom nol, `rᵢⱼ = 0` untuk kolom itu dan tampil peringatan yang menyebut kriteria tersebut.
4. **Matriks berbobot Y** — `yᵢⱼ = wⱼ · rᵢⱼ`.
5. **Solusi ideal** — `A⁺ⱼ = maxᵢ yᵢⱼ` untuk benefit dan `minᵢ yᵢⱼ` untuk cost; `A⁻ⱼ` kebalikannya.
6. **Jarak** — `D⁺ᵢ = √(Σⱼ (yᵢⱼ − A⁺ⱼ)²)` dan `D⁻ᵢ = √(Σⱼ (yᵢⱼ − A⁻ⱼ)²)`.
7. **Nilai preferensi** — `Vᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ)`; bila `D⁺ᵢ + D⁻ᵢ = 0` maka `Vᵢ = 0` disertai catatan.
8. **Ranking** — urutkan `Vᵢ` menurun. Nilai `V` yang sama persis (presisi penuh) mendapat peringkat sama dengan pola kompetisi (1, 1, 3); urutan tampilan di antara nilai sama memakai nama supplier menaik.

**Penyajian.** Ringkasan ranking akhir selalu tampil di atas akordeon langkah. Semua kartu langkah awalnya tertutup dan dapat dibuka-tutup satu per satu. Substitusi angka ditampilkan untuk tiap sel/baris, misalnya `rᵢⱼ = 120000 / √(120000² + …) = 0.5665`. Angka ditampilkan 4 desimal dengan titik desimal; perhitungan internal memakai presisi penuh. Perhitungan selalu memakai data yang sedang dikerjakan; bila belum disimpan, tampil banner "Perhitungan memakai perubahan yang belum disimpan".

### F-06 Impor XLSX

**Kontrak format (satu sheet, sheet pertama file):**

| Baris | Kolom A | Kolom B, C, … |
|---|---|---|
| 1 | label bebas (disarankan "Alternatif") | nama kriteria |
| 2 | label bebas (disarankan "Tipe") | `benefit` atau `cost` |
| 3 | label bebas (disarankan "Bobot") | angka > 0 |
| 4 ke bawah | nama supplier | nilai angka ≥ 0 untuk tiap kriteria |

- Hanya file `.xlsx`. Isi kolom A baris 1–3 diabaikan. Baris supplier kosong di bawah data diabaikan. Angka boleh berupa sel angka atau teks angka.
- **Validasi** (kesalahan dilaporkan per referensi sel, misalnya "C2: tipe harus benefit atau cost"; impor tidak dapat diterapkan bila ada kesalahan): minimal satu kriteria; nama kriteria wajib dan unik case-insensitive; tipe harus `benefit`/`cost`; bobot numerik > 0; nama supplier wajib dan unik case-insensitive; semua nilai numerik ≥ 0; tidak ada data di luar area kriteria yang didefinisikan header.
- **Template**: tombol Unduh Template menghasilkan file `.xlsx` satu sheet sesuai kontrak, berisi contoh kriteria dan dua baris supplier contoh.
- **Pratinjau** sebelum menerapkan menampilkan: kriteria ditambah/diperbarui/dihapus (beserta nilai yang ikut terhapus), supplier ditambah/diperbarui/dibiarkan, dan supplier yang akan berstatus belum lengkap.
- **Penerapan impor** (setelah konfirmasi; langsung tersimpan ke penyimpanan aktif):
  - Kriteria dari file menggantikan seluruh daftar kriteria proyek. Kriteria dengan nama sama (trim, case-insensitive) mempertahankan `id` dan mengambil nama, tipe, serta bobot dari file. Kriteria baru mendapat `id` baru. Kriteria proyek yang tidak ada di file dihapus beserta nilainya dari semua supplier.
  - Supplier di file: nama sama dengan supplier proyek → `id` dan nama proyek dipertahankan, seluruh nilainya diganti dengan nilai file untuk kriteria yang baru; nama baru → supplier ditambahkan. Supplier proyek yang tidak ada di file dibiarkan; nilainya untuk kriteria yang dihapus ikut hilang, dan untuk kriteria baru berstatus belum lengkap.
  - Perubahan yang belum disimpan di ruang kerja dibuang setelah pengguna menyetujui peringatan pada dialog impor.
- File rusak/bukan `.xlsx`/tanpa sheet menampilkan pesan galat dan tidak mengubah data.

### F-07 Penyimpanan dan model simpan

- Proyek yang dibuka menjadi salinan kerja di ruang kerja. Semua suntingan (kriteria, bobot, supplier, nilai) dilakukan pada salinan kerja ini.
- Tombol **Simpan Perubahan** di header proyek menulis seluruh dokumen proyek dalam satu operasi tulis (atomik), memperbarui `diperbaruiPada`, dan menampilkan toast berhasil. Status "Perubahan belum tersimpan" tampil selama salinan kerja berbeda dari versi tersimpan.
- Jika penyimpanan gagal, salinan kerja dan status belum tersimpan dipertahankan; tampil pesan galat dengan opsi coba lagi.
- Peringatan konfirmasi muncul saat menutup/memuat ulang tab atau meninggalkan ruang kerja bila ada perubahan belum tersimpan. Berpindah tab di dalam ruang kerja tidak memicu peringatan.
- Sumber data: Cloud Firestore pada mode Firebase, `localStorage` pada mode lokal, dengan bentuk data identik.

## 7. Non-Functional Requirements

- **Bahasa**: seluruh antarmuka, pesan, dialog, toast, dan README berbahasa Indonesia. Tanggal memakai locale `id-ID`. Angka memakai titik desimal tanpa pemisah ribuan agar konsisten dengan rumus dan Excel.
- **Responsif**: tata letak desktop (≥ 1024 px), tablet, dan ponsel (≥ 360 px) tanpa overflow halaman. Tabel lebar menggulir di dalam kontainernya; sidebar menjadi menu atas/sheet di ponsel. Target sentuh minimal 44 px.
- **Aksesibilitas (target WCAG 2.1 AA)**: kontras teks memadai, fokus keyboard terlihat, label pada semua input, `aria-expanded` pada akordeon, header tabel semantik, dialog mengunci fokus dan bisa ditutup dengan Esc, toast/error diumumkan ke pembaca layar.
- **Performa**: perhitungan TOPSIS berjalan di klien tanpa panggilan server; proyek berukuran 50 supplier × 20 kriteria selesai di bawah 100 ms pada perangkat menengah. Aksi input terasa langsung tanpa jeda tulis jaringan (tulis hanya saat Simpan/impor).
- **Keamanan**: akses Firestore dibatasi email pemilik; tidak ada service account/rahasia di klien atau repositori; berkas env tidak di-commit; konfigurasi Firebase web bukan rahasia dan keamanan bertumpu pada Firestore Rules.
- **Keandalan**: validasi sebelum menulis; penulisan dokumen utuh; data lokal bertahan setelah refresh sampai data situs dihapus pengguna.
- **Kompatibilitas**: dua versi terbaru Chrome, Edge, Firefox, dan Safari (termasuk browser ponsel umum).
- **Privasi**: tanpa analitik atau pelacak pihak ketiga; data hanya di Firestore milik pemilik atau `localStorage` pengguna.

## 8. Pages and Screens

Kerangka aplikasi: sidebar kiri berisi tautan dasbor dan indikator mode; di ponsel menjadi menu atas. Area utama berisi header halaman dan konten. Tema terang bergaya dashboard admin: latar abu-abu slate, aksen violet/plum bernuansa kosmetik, kartu putih bersudut lembut, badge hijau untuk benefit dan amber untuk cost, tipografi sans modern.

| Layar | Rute | Isi utama |
|---|---|---|
| Login | `/login` | Tombol "Masuk dengan Google", pesan penolakan akun, status loading. Di mode lokal langsung diarahkan ke dasbor; pengguna yang sudah masuk diarahkan ke dasbor. |
| Dasbor Proyek | `/` | Daftar kartu proyek (nama, deskripsi, jumlah kriteria/supplier, waktu diubah), tombol "Proyek Baru", aksi buka/ubah/hapus. Empty state, loading, dan galat. |
| Ruang Kerja Proyek | `/proyek/[id]` | Header proyek (nama, deskripsi, tombol "Simpan Perubahan", status belum tersimpan), tab: **Kriteria & Bobot**, **Alternatif & Nilai**, **Perhitungan & Ranking**. |
| Tidak ditemukan | rute proyek tak dikenal | Pesan proyek tidak ada dan tautan kembali ke dasbor. |

- **Dialog**: buat/ubah proyek; konfirmasi hapus proyek/kriteria/supplier; alur impor XLSX (pilih file → pratinjau/kesalahan → terapkan); konfirmasi perubahan belum tersimpan.
- **Tab Kriteria & Bobot**: form/tabel kriteria (nama, badge tipe, bobot, ubah, hapus), tombol tambah, ringkasan total bobot + bobot relatif + peringatan.
- **Tab Alternatif & Nilai**: tombol tambah supplier, tombol impor XLSX dan unduh template, tabel matriks nilai dengan status kelengkapan per supplier.
- **Tab Perhitungan & Ranking**: ringkasan ranking akhir, daftar kartu langkah buka-tutup, banner perubahan belum tersimpan, empty state prasyarat bila data belum lengkap.

## 9. Roles and Permissions

| Aktor | Akses |
|---|---|
| **Pemilik** (akun Google dengan email pemilik) | Baca/tulis penuh atas semua proyek di Firestore melalui aplikasi. |
| **Akun Google lain** | Ditolak saat login, langsung dikeluarkan, tidak dapat membaca/menulis data (ditegakkan Firestore Rules, bukan hanya UI). |
| **Pengguna belum login (mode Firebase)** | Hanya halaman login; rute lain dialihkan ke login. |
| **Pengguna mode lokal** | Tanpa identitas; akses penuh ke data di `localStorage` browser tersebut. Tidak ada data bersama antarperangkat/pengguna. |

Tidak ada peran lain (admin, editor, tamu, multi-pengguna).

## 10. Data Requirements

### Model data

| Entitas | Atribut | Aturan |
|---|---|---|
| Proyek Keputusan | `id` (id dokumen), `nama`, `deskripsi`, `kriteria[]`, `alternatif[]`, `dibuatPada`, `diperbaruiPada` | Nama wajib; deskripsi opsional; di Firestore satu dokumen `projects/{projectId}`. |
| Kriteria | `id`, `nama`, `tipe` (`benefit`/`cost`), `bobot` | Nama unik case-insensitive dalam proyek; bobot numerik > 0; `id` tetap saat diubah. |
| Supplier (Alternatif) | `id`, `nama`, `nilai` (peta `kriteriaId` → angka) | Nama unik case-insensitive dalam proyek; nilai numerik ≥ 0; kunci yang hilang berarti belum lengkap. |

- ID kriteria dan supplier adalah pengenal unik buatan klien yang tidak berubah saat diganti nama.
- Urutan kriteria dalam array = urutan kolom matriks dan perhitungan. Urutan supplier = urutan baris.
- Batas praktis: satu dokumen harus di bawah batas 1 MiB Firestore; ukuran pemakaian normal (puluhan kriteria dan supplier) jauh di bawahnya.
- Menghapus kriteria = menghapus kunci `kriteriaId` itu dari `nilai` semua supplier. Menghapus supplier = menghapus entrinya. Menghapus proyek = menghapus dokumen. Tidak ada soft delete/riwayat.

### Firestore dan keamanan

- Koleksi `projects`, satu dokumen per proyek (kriteria dan supplier tersimpan di dalam dokumen proyek).
- Firestore Rules: izin baca dan tulis hanya untuk permintaan terautentikasi yang email tokennya sama dengan email pemilik; seluruh akses lain ditolak. Email pemilik ditulis di berkas rules dan harus sama dengan `NEXT_PUBLIC_OWNER_EMAIL`.
- Data dimuat dan diperbarui secara realtime dari Firestore. Tidak ada cache offline/antrean sinkronisasi.

### Mode lokal (`localStorage`)

- Bentuk data proyek sama persis dengan mode Firebase; disimpan di kunci `localStorage` bercakupan aplikasi.
- Data bertahan setelah refresh dan hilang bila data situs dihapus atau browser berganti.
- Tidak ada sinkronisasi ke Firestore saat konfigurasi Firebase kemudian diisi; data lokal tidak dimigrasikan otomatis.

## 11. Integrations

| Integrasi | Kegunaan | Catatan |
|---|---|---|
| Firebase Authentication (Google) | Login hanya untuk email pemilik | Email pemilik dan domain Vercel didaftarkan di Authorized domains Firebase. |
| Cloud Firestore | Penyimpanan proyek mode Firebase | Dibatasi Firestore Rules ke email pemilik. |
| SheetJS | Membaca file `.xlsx` dan menulis template `.xlsx` | Hanya format kontrak satu sheet di F-06. |
| GitHub (repositori privat) | Sumber kode untuk Vercel | Pemilik menyimpan kode di repo privat. |
| Vercel | Hosting dan deploy | Variabel lingkungan diisi di pengaturan proyek Vercel; build ulang setelah perubahan env. |

**Variabel lingkungan yang disepakati:** lima variabel di F-01. Bila salah satu belum ada, aplikasi berada di mode lokal. Berkas contoh env (`.env.example`) memuat nama-nama ini tanpa nilai rahasia.

**Panduan (README, Bahasa Indonesia):** membuat proyek Firebase dan aplikasi web, mengaktifkan Google provider, menambah domain terotorisasi, membuat Firestore, menempelkan Firestore Rules dengan email pemilik, mengisi env lokal, menjalankan aplikasi, membuat repo GitHub privat, mengimpor ke Vercel, mengisi env Vercel, deploy, login pemilik, serta troubleshooting (ditolak sebagai non-pemilik, mode lokal tidak sengaja aktif).

## 12. Loading, Empty, and Error States

| Konteks | Loading | Kosong | Galat |
|---|---|---|---|
| Boot aplikasi / cek sesi | Skeleton/indikator "Memuat…" | — | Gagal memuat Firebase: tampilkan pesan dan opsi muat ulang. |
| Login | Tombol nonaktif saat proses | — | Pesan jelas untuk popup diblokir, jaringan gagal, atau akun bukan pemilik. |
| Dasbor proyek | Skeleton kartu | Ilustrasi/ajakan "Belum ada proyek" + tombol Proyek Baru | Banner galat + tombol Coba Lagi. |
| Ruang kerja proyek | Skeleton konten | Empty state per tab: belum ada kriteria / supplier | Proyek tidak ditemukan; gagal memuat data. |
| Tab Kriteria & Bobot | — | Ajakan tambah kriteria pertama | Validasi inline per field; peringatan total bobot ≠ 1. |
| Tab Alternatif & Nilai | — | Belum ada kriteria (arahkan ke tab kriteria) atau belum ada supplier (ajakan tambah) | Sel belum diisi/negatif/teks ditandai; banner incomplete. |
| Dialog impor | Memproses file | — | Daftar kesalahan per sel; file rusak/bukan `.xlsx`; impor tidak mengubah data. |
| Tab Perhitungan | — | Prasyarat belum lengkap ditampilkan sebagai checklist + tombol ke tab terkait | Peringatan kolom nol, total bobot ≠ 1, V = 0 (D⁺+D⁻ = 0). |
| Simpan perubahan | Tombol "Menyimpan…" | — | Toast galat; status belum tersimpan dan data di editor dipertahankan. |
| Mode lokal | — | — | Banner kuning menetap "Mode lokal: data hanya tersimpan di browser ini". |

## 13. MVP Scope, Out-of-Scope, Success Criteria

### MVP (semua fitur wajib)

Seluruh F-01 sampai F-07: login Google dan pembatasan email pemilik; mode lokal dengan peringatan; CRUD proyek; CRUD kriteria dengan tipe, bobot, total langsung, normalisasi, dan peringatan; CRUD supplier dengan matriks nilai dan status kelengkapan; perhitungan TOPSIS 8 langkah dengan tabel, rumus, substitusi angka, akordeon, dan ranking; impor/template XLSX sesuai kontrak; penyimpanan Firestore dan `localStorage`; README; deploy Vercel.

### Di luar lingkup

Multi-pengguna/berbagi peran; metode selain TOPSIS (SAW, WP, MOORA, AHP); riwayat versi/audit log; perbandingan skenario atau analisis sensitivitas; ekspor hasil ke PDF/Excel/Word; duplikasi proyek atau data contoh bawaan; impor multi-sheet atau pemetaan kolom bebas; dukungan `.xls`/CSV; mode offline Firestore/sinkronisasi dua arah; grafik/chart; nilai non-numerik atau sub-kriteria; folder/workspace; internasionalisasi bahasa lain; aplikasi mobile native/PWA; wizard setup Firebase dalam aplikasi; autosave per ketikan; soft delete/undo.

### Success criteria

- [ ] Pemilik bisa login Google dan mengelola proyek; akun lain ditolak; Firestore Rules menolak akses non-pemilik.
- [ ] Tanpa env Firebase, aplikasi berjalan penuh di mode lokal dengan banner peringatan; dengan env lengkap, data bertahan di Firestore setelah refresh.
- [ ] Proyek, kriteria, supplier, dan nilai dapat ditambah/diubah/dihapus sesuai aturan, termasuk hapus kriteria berantai dan status belum lengkap.
- [ ] Ringkasan bobot langsung berubah saat mengetik; peringatan muncul bila total ≠ 1; perhitungan memakai w/Σw.
- [ ] Data lengkap menghasilkan 8 langkah TOPSIS dengan tabel, rumus, substitusi angka, dan ranking; hasil cocok dengan perhitungan manual/acuan dalam 4 desimal.
- [ ] Kasus tepi tertangani: kolom nol, total bobot ≠ 1, V = 0, nilai V sama, bobot/nilai tidak valid, data belum lengkap.
- [ ] Impor XLSX memvalidasi per sel, menampilkan pratinjau, mengganti kriteria, meng-upsert supplier, membiarkan supplier lain, dan menandai supplier belum lengkap.
- [ ] Template XLSX terunduh dan dapat diimpor kembali tanpa kesalahan.
- [ ] UI berbahasa Indonesia, responsif di 360 px/768 px/1280 px, dapat dioperasikan keyboard, dan semua state loading/kosong/galat tampil.
- [ ] `npm run lint`, build produksi, dan semua tes unit lulus.
- [ ] Aplikasi dapat di-deploy ke Vercel dari repo GitHub privat dan dapat diakses pemilik.

## 14. Implementation Decisions

- **Stack**: Next.js (App Router), React, TypeScript, Tailwind CSS; Firebase Web SDK untuk Authentication dan Firestore; SheetJS untuk XLSX; ikon `lucide-react`; tes unit Vitest. Referensi versi saat perencanaan: Next.js 16.4.5 dan Firebase JS SDK 13.2.0.
- **Arsitektur**: aplikasi dashboard berbasis klien. Tidak ada route API atau Firebase Admin SDK; keamanan data sepenuhnya ditegakkan Firestore Rules. Data diakses lewat lapisan repositori dengan dua implementasi bertukar-tukar: Firestore (mode Firebase) dan `localStorage` (mode lokal). Mode dipilih saat build dari ketersediaan env.
- **Modul murni**: mesin evaluasi TOPSIS (data proyek → semua tabel langkah, peringatan, ranking) dan pipeline impor XLSX (berkas → validasi → rencana impor → proyek baru) dipisahkan dari UI dan penyimpanan agar dapat diuji langsung.
- **Form & state**: satu salinan kerja per proyek di ruang kerja; tombol Simpan global menulis dokumen utuh; perhitungan membaca salinan kerja.
- **Auth**: Google provider via Firebase Authentication. Email pemilik diperiksa di klien untuk UX dan di Firestore Rules untuk penegakan.
- **Deploy**: repositori GitHub privat terhubung ke Vercel; env diatur di Vercel. README memuat seluruh langkah manual.
- **Desain UI**: komponen dibuat sendiri dengan Tailwind (tanpa UI kit berat); teks Indonesia ditulis langsung tanpa kerangka i18n.

## 15. Testing Decisions

Prinsip: tes menguji perilaku yang terlihat dari luar pada seam tertinggi, bukan detail internal. Karena ini proyek greenfield, belum ada prior art pengujian.

- **Seam 1 — Mesin evaluasi TOPSIS (murni).** Masukan: proyek lengkap. Keluaran: tabel tiap langkah, peringatan, ranking. Tes: contoh acuan yang dihitung manual (campuran benefit/cost, hasil tiap matriks, A⁺/A⁻, D⁺/D⁻, V, ranking cocok sampai 4 desimal); total bobot ≠ 1 tetap dinormalisasi + peringatan; kolom nol menghasilkan r = 0 + peringatan; D⁺ = D⁻ = 0 menghasilkan V = 0; dua V sama mendapat peringkat sama (1, 1, 3); data belum lengkap/tanpa kriteria/tanpa supplier menghasilkan daftar kekurangan tanpa ranking.
- **Seam 2 — Pipeline impor XLSX (murni).** Masukan: isi workbook dan proyek saat ini. Keluaran: daftar kesalahan atau rencana impor terapan. Tes: file valid (kriteria baru, kriteria dihapus/diperbarui, supplier baru, supplier senama diperbarui, supplier lain dibiarkan, supplier lama menjadi belum lengkap untuk kriteria baru); pencocokan nama trim/case-insensitive; kesalahan per sel (tipe salah, bobot ≤ 0, nilai negatif, nama ganda/kosong, kolom tanpa header); file tanpa kriteria ditolak; template yang dihasilkan dapat diparse kembali tanpa kesalahan.
- **Seam 3 — Kontrak repositori penyimpanan.** Kedua adaptor harus lolos perilaku kontrak yang sama (buat/baca/ubah/hapus proyek, urutan daftar, waktu diubah). Adaptor `localStorage` diuji otomatis; adaptor Firestore diverifikasi dengan emulator bila tersedia atau daftar periksa manual (login pemilik, penolakan non-pemilik, tulis/baca).
- **UI**: verifikasi manual alur kritis (login, CRUD, isi matriks, akordeon langkah, impor, mode lokal, responsif, keyboard). Tidak ada otomasi E2E browser pada MVP.

## 16. Assumptions and Decisions Requiring Approval

### Asumsi

1. Email Google pemilik belum diberikan (Pertanyaan 5 dilewati); nilainya diisi pemilik saat setup di env dan Firestore Rules. README memakai placeholder yang jelas.
2. Push ke GitHub dan deploy Vercel dilakukan pemilik; agen menyiapkan kode dan panduan. Pemilik sudah atau akan membuat proyek Firebase, repositori GitHub privat, dan akun Vercel.
3. Variabel lingkungan Firebase diisi sebelum build Vercel; mode operasi terkunci saat build dan perubahan env memerlukan deploy ulang.
4. Tidak ada data contoh/seed bawaan; proyek dimulai kosong. Hanya template impor yang memuat contoh baris.
5. Browser modern dengan koneksi internet untuk mode Firebase.

### Keputusan desain yang perlu Anda setujui

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Satu tombol **Simpan Perubahan** global per proyek (bukan simpan per tab); perhitungan memakai salinan kerja dan menampilkan banner bila belum disimpan. | Menghindari konflik antar-tab; hapus kriteria dan pembersihan nilainya tersimpan bersamaan. |
| 2 | Angka tampil 4 desimal dengan titik, tanpa pemisah ribuan; perhitungan presisi penuh. | Konsisten dengan rumus dan input Excel. |
| 3 | Nilai V sama persis → peringkat kompetisi (1, 1, 3); urutan tampilan di antara yang sama menurut nama supplier. | Aturan deterministik dan lazim. |
| 4 | Impor: kriteria file menggantikan daftar kriteria proyek; supplier senama mempertahankan `id` dan nama proyek, nilainya diganti; supplier lain dibiarkan; impor langsung tersimpan dan membuang suntingan belum tersimpan setelah konfirmasi. | Sesuai pilihan A dan keputusan upsert supplier. |
| 5 | File impor wajib memuat minimal satu kriteria; hanya sheet pertama; kolom A baris 1–3 diabaikan; template berisi contoh kriteria dan dua supplier contoh. | Menghindari impor kosong/ambigu. |
| 6 | Sel kosong bukan nol; proyek boleh sementara tanpa kriteria/supplier; perhitungan aktif hanya bila minimal satu kriteria, satu supplier, dan semua nilai lengkap. | Mencegah hasil menyesatkan. |
| 7 | Kolom nol → `r = 0` + peringatan; `D⁺ + D⁻ = 0` → `V = 0`. | Menjaga rumus tetap terdefinisi. |
| 8 | Semua kartu langkah awalnya tertutup; ringkasan ranking selalu tampil di atas. Panduan setup hanya di README (tanpa wizard dalam aplikasi); tanpa grafik/ekspor hasil. | Fokus pada kebutuhan yang diminta. |

## 17. Further Notes

- Belum ada issue tracker pada lingkungan ini, sehingga PRD disimpan sebagai `PRD.md` di akar proyek dan belum diberi label issue tracker.
- Setelah PRD ini disetujui, langkah berikutnya adalah rencana implementasi (urutan pekerjaan dan verifikasi), lalu pembangunan aplikasi.

## 18. Glossary

| Istilah | Makna |
|---|---|
| Proyek Keputusan | Wadah satu studi seleksi supplier beserta kriteria, supplier, dan nilainya. |
| Kriteria | Atribut penilaian supplier; punya tipe benefit/cost dan bobot. |
| Bobot (bⱼ) | Angka bebas > 0; bobot relatif `wⱼ = bⱼ / Σbⱼ` dipakai dalam perhitungan. |
| Supplier / Alternatif | Pihak yang dinilai; baris pada matriks keputusan. |
| Nilai (xᵢⱼ) | Angka ≥ 0 milik supplier i untuk kriteria j; kosong berarti belum lengkap. |
| A⁺ / A⁻ | Solusi ideal positif (max benefit, min cost) dan negatif (min benefit, max cost). |
| D⁺ / D⁻ | Jarak Euclidean tiap supplier ke A⁺ / A⁻. |
| Vᵢ | Nilai preferensi `D⁻ / (D⁺ + D⁻)`; dasar ranking. |
| Mode Firebase | Login Google, data di Cloud Firestore, aturan akses email pemilik. |
| Mode Lokal | Tanpa konfigurasi Firebase; data di `localStorage`, login dilewati, banner peringatan. |
| Template XLSX | File satu sheet contoh format impor yang dapat diunduh dari aplikasi. |
