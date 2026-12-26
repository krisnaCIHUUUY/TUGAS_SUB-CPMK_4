import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  dapatkanAuthFirebase,
} from "./client";

const PESAN_GALAT_AUTH: Record<string, string> = {
  "auth/popup-blocked":
    "Popup masuk diblokir oleh browser. Izinkan popup untuk situs ini lalu coba lagi.",
  "auth/popup-closed-by-user":
    "Jendela masuk Google ditutup sebelum proses selesai. Silakan coba lagi.",
  "auth/cancelled-popup-request":
    "Proses masuk dibatalkan karena ada percobaan masuk lain yang sedang berjalan. Silakan coba lagi.",
  "auth/network-request-failed":
    "Tidak dapat terhubung ke layanan autentikasi karena masalah jaringan. Periksa koneksi internet lalu coba lagi.",
  "auth/unauthorized-domain":
    "Domain aplikasi ini belum terdaftar di Firebase Authentication (Authorized domains). Tambahkan domain tersebut terlebih dahulu.",
  "auth/operation-not-allowed":
    "Metode masuk dengan Google belum diaktifkan di Firebase Authentication.",
  "auth/too-many-requests":
    "Terlalu banyak percobaan masuk. Tunggu beberapa saat lalu coba lagi.",
  "auth/user-disabled": "Akun Google ini telah dinonaktifkan.",
  "auth/internal-error":
    "Terjadi galat internal pada layanan autentikasi Firebase. Silakan coba lagi.",
};

const PESAN_GALAT_AUTH_UMUM =
  "Gagal memproses autentikasi Google. Silakan muat ulang halaman lalu coba lagi.";

function kodeGalatAuth(galat: unknown): string | null {
  if (typeof galat !== "object" || galat === null) return null;
  if (!("code" in galat)) return null;
  const kode = galat.code;
  if (typeof kode !== "string" || kode.trim().length === 0) return null;
  return kode.trim();
}

export function pesanGalatAuth(galat: unknown): string {
  const kode = kodeGalatAuth(galat);
  if (kode !== null && kode in PESAN_GALAT_AUTH) {
    return PESAN_GALAT_AUTH[kode];
  }
  return PESAN_GALAT_AUTH_UMUM;
}

export async function masukDenganGoogle(): Promise<User> {
  const auth = dapatkanAuthFirebase();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const kredensial = await signInWithPopup(auth, provider);
  return kredensial.user;
}

export async function keluarDariFirebase(): Promise<void> {
  await signOut(dapatkanAuthFirebase());
}

export function pantauSesiAuth(
  onPengguna: (pengguna: User | null) => void,
  onGalat: (galat: Error) => void,
): () => void {
  let auth;
  try {
    auth = dapatkanAuthFirebase();
  } catch (galat) {
    onGalat(galat instanceof Error ? galat : new Error(PESAN_GALAT_AUTH_UMUM));
    return () => {};
  }

  return onAuthStateChanged(auth, onPengguna, (galat) => {
    onGalat(new Error(pesanGalatAuth(galat)));
  });
}
