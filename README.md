# SPK TOPSIS Seleksi Supplier Kosmetik

Aplikasi web untuk membantu memilih supplier kosmetik dengan metode TOPSIS. Pemilik dapat mengelola proyek keputusan, kriteria dan bobot, supplier dan nilai, melihat perhitungan delapan langkah beserta ranking, serta mengimpor data dari file `.xlsx` atau mengunduh template.

Aplikasi berjalan di klien saja: Next.js App Router, React, TypeScript, Tailwind CSS, Firebase Web SDK (`firebase/auth`, `firebase/firestore`), dan SheetJS. Tidak ada API route, Route Handler, Server Action, maupun Firebase Admin SDK.

Ada dua mode operasi:

| Mode | Kapan aktif | Login | Penyimpanan data |
|---|---|---|---|
| **Mode Firebase** | Kelima variabel lingkungan terisi semua | Google Sign-In, hanya email pemilik | Cloud Firestore koleksi `projects` |
| **Mode Lokal** | Salah satu variabel kosong atau tidak ada | Dilewati | `localStorage` browser dengan banner kuning "Mode Lokal" |

Mode ditentukan saat build. Mengubah variabel lingkungan di Vercel memerlukan build atau deploy ulang. Tidak ada wizard penyiapan Firebase di dalam aplikasi; seluruh penyiapan dilakukan manual di Firebase Console dan Vercel mengikuti panduan ini.

## Prasyarat

- Node.js LTS versi 20 atau lebih baru dan npm.
- Akun Google (untuk Firebase dan login pemilik).
- Akun GitHub.
- Akun Vercel.
- Browser modern (Chrome, Edge, Firefox, atau Safari versi terbaru).
- Git, opsional untuk clone repositori.

## Menjalankan Mode Lokal

Mode Lokal cocok untuk mencoba aplikasi tanpa akun Firebase. Dari checkout bersih:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Karena kelima variabel lingkungan belum lengkap, aplikasi otomatis masuk Mode Lokal:

- Login dilewati dan Anda langsung diarahkan ke dasbor.
- Banner kuning "Mode Lokal" tampil di setiap halaman dan indikator mode menunjukkan "Mode Lokal".
- Data disimpan di `localStorage` browser (`spk-topsis:projects:v1`), bertahan setelah refresh, dan hilang bila data situs dihapus.
- Data tidak disinkronkan ke perangkat lain dan tidak dimigrasikan otomatis ke Firestore bila kelak Mode Firebase diaktifkan.

Untuk memastikan kembali ke Mode Lokal setelah pernah memakai Mode Firebase, kosongkan atau hapus file `.env.local`, lalu jalankan ulang `npm run dev`. Di Vercel, kosongkan atau hapus variabel lingkungan terkait lalu redeploy.

Pemeriksaan kualitas yang tersedia (sesuai `package.json`):

```bash
npm run lint
npm run typecheck
npm run test:run
npm run build
npm start
```

`npm start` menjalankan hasil build produksi dari `npm run build` di `http://localhost:3000`.

## Menyiapkan Firebase (Mode Firebase)

Ikuti urutan berikut untuk mengaktifkan Mode Firebase.

### 1. Membuat proyek Firebase

1. Buka `https://console.firebase.google.com/` dan masuk dengan akun Google pemilik.
2. Klik **Add project** (atau **Tambahkan proyek**), beri nama proyek, lalu lanjutkan.
3. Google Analytics boleh dinonaktifkan. Aplikasi ini tidak memasang analitik atau pelacak pihak ketiga.

### 2. Menambahkan aplikasi web dan menyalin konfigurasi

1. Di halaman **Project settings** (ikon roda gigi) > **General**, pilih **Your apps** lalu klik ikon web `</>`.
2. Daftarkan aplikasi web dengan nickname bebas, lalu klik **Register app**.
3. Firebase menampilkan objek konfigurasi. Salin nilainya ke variabel lingkungan berikut:

| Nilai di konfigurasi Firebase | Variabel lingkungan |
|---|---|
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |

4. Isi `NEXT_PUBLIC_OWNER_EMAIL` dengan alamat email Google pemilik.

Konfigurasi web Firebase bukan rahasia; nilai ini memang dikirim ke browser. Keamanan data bertumpu pada Firestore Rules, bukan pada kerahasiaan konfigurasi. Jangan pernah commit file `.env.local` karena berisi pengaturan lingkungan Anda; `.gitignore` sudah mengabaikan `.env*` kecuali `.env.example`.

### 3. Mengaktifkan Google provider

1. Buka menu **Build** > **Authentication**, klik **Get started**.
2. Buka tab **Sign-in method**, pilih **Google**, aktifkan **Enable**.
3. Pilih **Support email** (email pemilik), lalu klik **Save**.

### 4. Menambahkan Authorized domains

1. Buka **Authentication** > **Settings** > **Authorized domains**.
2. `localhost` biasanya sudah terdaftar.
3. Tambahkan domain Vercel Anda, misalnya `nama-proyek.vercel.app`, dan domain kustom bila ada. Domain Vercel diketahui setelah proyek diimpor ke Vercel; Anda dapat kembali ke langkah ini setelah deploy.
4. Tanpa domain yang terdaftar, login akan gagal dengan galat `auth/unauthorized-domain`.

### 5. Membuat Cloud Firestore

1. Buka menu **Build** > **Firestore Database**, klik **Create database**.
2. Pilih edisi **Standard** dan mode **production** (atau mulai mode production lalu pasang Rules pada langkah berikut).
3. Pilih lokasi server yang sesuai, lalu selesaikan pembuatan database.

Data disimpan di koleksi `projects`, satu dokumen per proyek.

### 6. Memasang Firestore Rules

1. Buka **Build** > **Firestore Database** > tab **Rules**.
2. Tempel isi `firestore.rules` di repositori. Untuk email pemilik lain, ganti alamat email pada berkas tersebut dengan email Google pemilik dalam huruf kecil. Contoh kerangka aturannya:

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /projects/{projectId} {
      // Ganti 'ganti_dengan_email_pemilik' dengan email pemilik (huruf kecil).
      allow read, write: if request.auth != null
        && request.auth.token.email is string
        && request.auth.token.email.lower() == 'ganti_dengan_email_pemilik';
    }
  }
}
```

Berkas `firestore.rules` di repositori sudah berisi email pemilik proyek ini dan sudah diterapkan ke Firebase. Untuk proyek dengan email pemilik berbeda, ganti alamat email di berkas tersebut agar sama dengan `NEXT_PUBLIC_OWNER_EMAIL`, lalu deploy ulang (`npx -y firebase-tools@latest deploy --only firestore:rules`).

3. Klik **Publish**.

Ketentuan penting:

- Email di Rules harus sama dengan nilai `NEXT_PUBLIC_OWNER_EMAIL`. Perbandingan di Rules memakai `request.auth.token.email.lower()`, jadi tulis email di Rules dalam huruf kecil agar cocok tanpa memedulikan huruf besar-kecil di sisi aplikasi.
- Rules adalah batas keamanan sebenarnya. Hanya permintaan terautentikasi dengan email pemilik yang boleh membaca dan menulis `projects/{projectId}`; semua akses lain ditolak.
- Jangan melemahkan aturan, misalnya dengan mengizinkan akses tanpa autentikasi atau email lain.
- Setiap kali mengubah Rules, klik **Publish** agar berlaku.

### 7. Mengisi env lokal

Salin file contoh lalu isi kelima nilainya:

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Buka `.env.local` dan isi kelima variabel: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, dan `NEXT_PUBLIC_OWNER_EMAIL`. Untuk memakai Mode Lokal, pastikan kelimanya tidak lengkap (kosongkan atau hapus file).

### 8. Menjalankan aplikasi

```bash
npm run dev
```

Buka `http://localhost:3000`. Anda akan diarahkan ke `/login`. Klik **Masuk dengan Google** dan pilih akun pemilik. Setelah berhasil:

- Anda masuk ke dasbor proyek.
- Sesi bertahan setelah refresh.
- Tombol **Keluar** tersedia di sidebar pada desktop dan di menu pada layar kecil.

Perubahan variabel lingkungan di Vercel memerlukan build atau deploy ulang karena mode operasi dikunci saat build.

## Menyimpan ke GitHub (privat)

1. Buat repositori baru berstatus **Private** di GitHub, melalui situs GitHub atau CLI `gh`:

```bash
gh repo create nama-repo --private --source=. --remote=origin --push
```

Bila membuat repo kosong secara manual:

```bash
git init
git add .
git status
git commit -m "feat: SPK TOPSIS seleksi supplier kosmetik"
git branch -M main
git remote add origin https://github.com/username/nama-repo.git
git push -u origin main
```

Sebelum commit, pastikan `git status` tidak menampilkan `.env` atau `.env.local`. `.gitignore` sudah mengabaikan `.env*` kecuali `.env.example`. Jangan pernah memaksa menambahkan file env ke git.

## Deploy ke Vercel

1. Masuk ke Vercel, pilih **Add New** > **Project**, lalu impor repositori GitHub privat tadi.
2. Framework **Next.js** terdeteksi otomatis. Biarkan pengaturan build default.
3. Di bagian **Environment Variables**, tambahkan kelima variabel lingkungan untuk lingkungan **Production**, **Preview**, dan **Development** dengan nilai Firebase yang sama seperti di `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_OWNER_EMAIL`
4. Klik **Deploy**.
5. Setelah deploy selesai, salin domain Vercel (misalnya `nama-proyek.vercel.app`) ke Firebase **Authentication** > **Settings** > **Authorized domains** bila belum terdaftar.
6. Buka domain Vercel dan login dengan akun pemilik.

Setiap mengubah variabel lingkungan di Vercel, lakukan Redeploy agar nilai baru dipakai saat build.

## Format data dan keamanan

- Koleksi Firestore: `projects`, satu dokumen per proyek di `projects/{projectId}`.
- Field dokumen proyek: `id`, `nama`, `deskripsi`, `kriteria`, `alternatif`, `dibuatPada`, dan `diperbaruiPada`. Setiap kriteria memiliki `id`, `nama`, `tipe` (`benefit` atau `cost`), dan `bobot`. Setiap alternatif (supplier) memiliki `id`, `nama`, dan `nilai` berupa peta `kriteriaId` ke angka. Waktu `dibuatPada` dan `diperbaruiPada` disimpan sebagai string ISO 8601.
- Bentuk data di Mode Lokal sama persis dengan Mode Firebase.
- Tidak ada API route, Route Handler, Server Action, atau Firebase Admin SDK. Semua akses data dari browser melalui Firestore Rules.
- Tidak ada analitik atau pelacak pihak ketiga.
- Data Mode Lokal tidak dimigrasikan otomatis ke Firestore.

## Pemecahan masalah

### Akun bukan pemilik ditolak

**Gejala:** Setelah memilih akun Google, akun langsung dikeluarkan dan muncul pesan penolakan.

**Solusi:** Masuk dengan akun Google yang emailnya sama dengan `NEXT_PUBLIC_OWNER_EMAIL`. Pastikan email di Firestore Rules juga sudah ditulis dalam huruf kecil dan sama dengan email tersebut.

### Mode Lokal aktif tanpa disengaja

**Gejala:** Login dilewati dan banner kuning "Mode Lokal" tampil padahal Anda ingin Mode Firebase.

**Solusi:** Periksa kelima variabel lingkungan ada dan tidak kosong di `.env.local` (lokal) atau di Environment Variables Vercel. Restart dev server atau redeploy setelah memperbaiki. Ingat, variabel kosong berarti Mode Lokal, dan data yang tersimpan di Mode Lokal tidak otomatis pindah ke Firestore.

### Popup masuk diblokir

**Gejala:** Login gagal dengan pesan bahwa popup diblokir browser.

**Solusi:** Izinkan popup untuk situs atau `localhost` di pengaturan browser, atau buka aplikasi lewat tab baru lalu coba lagi. Pesan di aplikasi menjelaskan langkah ini.

### Domain belum terotorisasi

**Gejala:** Login gagal dengan pesan `auth/unauthorized-domain`.

**Solusi:** Tambahkan domain yang Anda buka (domain Vercel atau domain kustom, dan `localhost` untuk pengembangan) di Firebase **Authentication** > **Settings** > **Authorized domains**.

### `permission-denied` saat membaca atau menulis data

**Gejala:** Data gagal dimuat atau disimpan dengan pesan izin ditolak.

**Solusi:** Periksa email di Firestore Rules sudah sama dengan `NEXT_PUBLIC_OWNER_EMAIL`, sudah menekan **Publish** setelah mengubah Rules, dan sesi login memakai akun pemilik.

### `auth/operation-not-allowed`

**Gejala:** Login gagal karena Google provider belum aktif.

**Solusi:** Buka Firebase **Authentication** > **Sign-in method**, aktifkan **Google**, pilih support email, lalu klik **Save**.

## Daftar periksa manual Mode Firebase

Verifikasi langsung Mode Firebase memerlukan proyek Firebase milik pemilik dengan kelima variabel lingkungan terisi.

- Login dengan akun pemilik berhasil dan sesi bertahan setelah refresh.
- Akun Google lain langsung dikeluarkan dan melihat pesan penolakan.
- Buat proyek, lalu simpan perubahan kriteria dan supplier; data muncul di Cloud Firestore koleksi `projects`.
- Refresh halaman; data proyek tetap ada.
- Klik **Keluar**; aplikasi kembali ke halaman login dan rute terlindungi tidak dapat dibuka tanpa masuk.
