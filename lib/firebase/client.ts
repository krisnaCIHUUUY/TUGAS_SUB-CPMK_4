import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { bacaEnvPublik, deteksiMode, MODE_OPERASI } from "@/lib/config/mode";

const PESAN_MODE_BUKAN_FIREBASE =
  "Firebase hanya dapat digunakan pada Mode Firebase dengan kelima variabel lingkungan yang lengkap.";
const PESAN_KONFIGURASI_TIDAK_LENGKAP =
  "Konfigurasi Firebase belum lengkap. Pastikan kelima variabel lingkungan Firebase sudah terisi.";

interface KonfigurasiFirebase {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  emailPemilik: string;
}

function bacaKonfigurasiFirebase(): KonfigurasiFirebase {
  if (MODE_OPERASI !== "firebase") {
    throw new Error(PESAN_MODE_BUKAN_FIREBASE);
  }

  const env = bacaEnvPublik();
  if (deteksiMode(env) !== "firebase") {
    throw new Error(PESAN_KONFIGURASI_TIDAK_LENGKAP);
  }

  const apiKey = env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ?? "";
  const authDomain = env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? "";
  const projectId = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? "";
  const appId = env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() ?? "";
  const emailPemilik = env.NEXT_PUBLIC_OWNER_EMAIL?.trim() ?? "";

  if (
    apiKey.length === 0 ||
    authDomain.length === 0 ||
    projectId.length === 0 ||
    appId.length === 0 ||
    emailPemilik.length === 0
  ) {
    throw new Error(PESAN_KONFIGURASI_TIDAK_LENGKAP);
  }

  return { apiKey, authDomain, projectId, appId, emailPemilik };
}

export function emailPemilikFirebase(): string {
  return bacaKonfigurasiFirebase().emailPemilik;
}

export function dapatkanAppFirebase(): FirebaseApp {
  const konfigurasi = bacaKonfigurasiFirebase();
  const aplikasiLama = getApps();
  if (aplikasiLama.length > 0) {
    return getApp();
  }
  return initializeApp({
    apiKey: konfigurasi.apiKey,
    authDomain: konfigurasi.authDomain,
    projectId: konfigurasi.projectId,
    appId: konfigurasi.appId,
  });
}

export function dapatkanAuthFirebase(): Auth {
  return getAuth(dapatkanAppFirebase());
}

export function dapatkanDbFirebase(): Firestore {
  return getFirestore(dapatkanAppFirebase());
}
