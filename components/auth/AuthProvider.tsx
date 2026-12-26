"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MODE_OPERASI } from "@/lib/config/mode";
import {
  PESAN_AKUN_BUKAN_PEMILIK,
  apakahEmailPemilik,
} from "@/lib/auth/owner";

export interface PenggunaAuth {
  uid: string;
  email: string | null;
  nama: string | null;
}

export type StatusAuth = "memuat" | "siap" | "galat";

export interface AuthContextValue {
  status: StatusAuth;
  pengguna: PenggunaAuth | null;
  galat: string | null;
  pesanLogin: string | null;
  sedangMasuk: boolean;
  sedangKeluar: boolean;
  masukDenganGoogle: () => Promise<void>;
  keluar: () => Promise<void>;
  cobaMuatUlangAuth: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PESAN_GALAT_UMUM =
  "Gagal memuat Firebase. Periksa konfigurasi dan koneksi internet, lalu coba lagi.";

function pesanDari(galat: unknown, format?: (g: unknown) => string): string {
  if (format) {
    try {
      const pesan = format(galat);
      if (pesan.trim()) return pesan;
    } catch {
      // pakai pesan cadangan di bawah
    }
  }
  if (galat instanceof Error && galat.message.trim()) return galat.message;
  return PESAN_GALAT_UMUM;
}

async function formatGalatAuth(
  galat: unknown,
  modul?: typeof import("@/lib/firebase/auth"),
): Promise<string> {
  if (modul) return pesanDari(galat, modul.pesanGalatAuth);
  try {
    const dimuat = await import("@/lib/firebase/auth");
    return pesanDari(galat, dimuat.pesanGalatAuth);
  } catch {
    return pesanDari(galat);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const modeFirebase = MODE_OPERASI === "firebase";
  const [status, setStatus] = useState<StatusAuth>(
    modeFirebase ? "memuat" : "siap",
  );
  const [pengguna, setPengguna] = useState<PenggunaAuth | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [pesanLogin, setPesanLogin] = useState<string | null>(null);
  const [sedangMasuk, setSedangMasuk] = useState(false);
  const [sedangKeluar, setSedangKeluar] = useState(false);
  const [percobaan, setPercobaan] = useState(0);
  const refAktif = useRef(true);

  useEffect(() => {
    refAktif.current = true;
    return () => {
      refAktif.current = false;
    };
  }, []);

  useEffect(() => {
    if (!modeFirebase) return;
    let aktif = true;
    let unsubscribe: (() => void) | null = null;

    async function mulai() {
      let modulAuth: typeof import("@/lib/firebase/auth") | null = null;
      try {
        const [auth, klien] = await Promise.all([
          import("@/lib/firebase/auth"),
          import("@/lib/firebase/client"),
        ]);
        modulAuth = auth;
        if (!aktif) return;

        const emailPemilik = klien.emailPemilikFirebase();
        unsubscribe = auth.pantauSesiAuth(
          (penggunaAuth) => {
            if (!aktif) return;
            if (!penggunaAuth) {
              setPengguna(null);
              setStatus("siap");
              return;
            }
            if (apakahEmailPemilik(penggunaAuth.email, emailPemilik)) {
              setPengguna({
                uid: penggunaAuth.uid,
                email: penggunaAuth.email,
                nama: penggunaAuth.displayName,
              });
              setStatus("siap");
              setGalat(null);
              setPesanLogin(null);
              return;
            }
            setPengguna(null);
            setStatus("siap");
            setPesanLogin(PESAN_AKUN_BUKAN_PEMILIK);
            void auth.keluarDariFirebase().catch(() => {
              // akun tetap terkunci oleh cek pemilik di klien dan Firestore Rules
            });
          },
          (galatAuth) => {
            if (!aktif) return;
            setGalat(pesanDari(galatAuth, auth.pesanGalatAuth));
            setStatus("galat");
          },
        );
      } catch (e) {
        if (!aktif) return;
        const pesan = await formatGalatAuth(e, modulAuth ?? undefined);
        if (!aktif) return;
        setGalat(pesan);
        setStatus("galat");
      }
    }

    void mulai();
    return () => {
      aktif = false;
      unsubscribe?.();
    };
  }, [modeFirebase, percobaan]);

  const masukDenganGoogle = useCallback(async () => {
    if (!modeFirebase) return;
    setSedangMasuk(true);
    setPesanLogin(null);
    let modulAuth: typeof import("@/lib/firebase/auth") | null = null;
    try {
      const [auth, klien] = await Promise.all([
        import("@/lib/firebase/auth"),
        import("@/lib/firebase/client"),
      ]);
      modulAuth = auth;
      const emailPemilik = klien.emailPemilikFirebase();
      const penggunaAuth = await auth.masukDenganGoogle();

      if (!apakahEmailPemilik(penggunaAuth.email, emailPemilik)) {
        if (refAktif.current) {
          setPengguna(null);
          setPesanLogin(PESAN_AKUN_BUKAN_PEMILIK);
        }
        try {
          await auth.keluarDariFirebase();
        } catch {
          // abaikan; akun tetap terkunci
        }
        return;
      }

      if (!refAktif.current) return;
      setPengguna({
        uid: penggunaAuth.uid,
        email: penggunaAuth.email,
        nama: penggunaAuth.displayName,
      });
      setStatus("siap");
      setGalat(null);
      setPesanLogin(null);
    } catch (e) {
      const pesan = await formatGalatAuth(e, modulAuth ?? undefined);
      if (refAktif.current) setPesanLogin(pesan);
    } finally {
      if (refAktif.current) setSedangMasuk(false);
    }
  }, [modeFirebase]);

  const keluar = useCallback(async () => {
    if (!modeFirebase) return;
    setSedangKeluar(true);
    let modulAuth: typeof import("@/lib/firebase/auth") | null = null;
    try {
      modulAuth = await import("@/lib/firebase/auth");
      await modulAuth.keluarDariFirebase();
    } catch (e) {
      throw new Error(await formatGalatAuth(e, modulAuth ?? undefined));
    } finally {
      if (refAktif.current) setSedangKeluar(false);
    }
  }, [modeFirebase]);

  const cobaMuatUlangAuth = useCallback(() => {
    if (!modeFirebase) return;
    setStatus("memuat");
    setGalat(null);
    setPercobaan((nilai) => nilai + 1);
  }, [modeFirebase]);

  const nilai = useMemo<AuthContextValue>(
    () => ({
      status,
      pengguna,
      galat,
      pesanLogin,
      sedangMasuk,
      sedangKeluar,
      masukDenganGoogle,
      keluar,
      cobaMuatUlangAuth,
    }),
    [
      status,
      pengguna,
      galat,
      pesanLogin,
      sedangMasuk,
      sedangKeluar,
      masukDenganGoogle,
      keluar,
      cobaMuatUlangAuth,
    ],
  );

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const konteks = useContext(AuthContext);
  if (!konteks) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider.");
  }
  return konteks;
}
