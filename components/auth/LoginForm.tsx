"use client";

import { useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, LogIn } from "lucide-react";
import { MODE_OPERASI } from "@/lib/config/mode";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "./AuthProvider";

export function LoginForm() {
  const {
    status,
    pengguna,
    galat,
    pesanLogin,
    sedangMasuk,
    masukDenganGoogle,
    cobaMuatUlangAuth,
  } = useAuth();
  const router = useRouter();
  const modeFirebase = MODE_OPERASI === "firebase";
  const diarahkanKeDasbor =
    !modeFirebase || (status === "siap" && pengguna !== null);

  useEffect(() => {
    if (diarahkanKeDasbor) router.replace("/");
  }, [diarahkanKeDasbor, router]);

  if (diarahkanKeDasbor) {
    return (
      <div aria-busy="true" className="mx-auto w-full max-w-md py-6 sm:py-10">
        <Card className="p-6 sm:p-8">
          <p role="status" className="text-sm font-semibold text-ink">
            Mengalihkan ke dasbor…
          </p>
        </Card>
      </div>
    );
  }

  if (status === "memuat") {
    return (
      <div aria-busy="true" className="mx-auto w-full max-w-md py-2 sm:py-8">
        <Card className="p-6 sm:p-8">
          <p role="status" className="text-sm font-semibold text-ink">
            Memuat sesi…
          </p>
          <div aria-hidden="true" className="mt-5 space-y-3">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="mt-2 h-11 w-full rounded-lg" />
          </div>
        </Card>
      </div>
    );
  }

  if (status === "galat") {
    return (
      <div className="mx-auto w-full max-w-md py-2 sm:py-8">
        <Card role="alert" className="p-6 sm:p-8">
          <h1 className="text-xl font-bold tracking-tight text-ink">
            Gagal memuat Firebase
          </h1>
          <p className="mt-2 break-words text-sm leading-relaxed text-ink-soft">
            {galat ?? "Terjadi kesalahan saat memuat sesi."}
          </p>
          <Button
            variant="secondary"
            onClick={cobaMuatUlangAuth}
            className="mt-5 w-full"
          >
            Coba Lagi
          </Button>
        </Card>
      </div>
    );
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sedangMasuk || status !== "siap") return;
    void masukDenganGoogle();
  }

  return (
    <div className="mx-auto w-full max-w-md py-2 sm:py-8">
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Masuk ke SPK TOPSIS
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Hanya akun Google pemilik yang dapat mengelola proyek. Data proyek
          tersimpan di Cloud Firestore.
        </p>

        {pesanLogin ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
              aria-hidden="true"
            />
            <p className="min-w-0 break-words leading-relaxed">{pesanLogin}</p>
          </div>
        ) : null}

        <form onSubmit={kirim} noValidate className="mt-6">
          <Button
            type="submit"
            disabled={status !== "siap" || sedangMasuk}
            aria-busy={sedangMasuk ? "true" : undefined}
            className="w-full"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {sedangMasuk ? "Memproses…" : "Masuk dengan Google"}
          </Button>
        </form>

        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Jika popup Google diblokir browser, izinkan popup untuk situs ini lalu
          coba lagi.
        </p>
      </Card>
    </div>
  );
}
