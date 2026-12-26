"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MODE_OPERASI } from "@/lib/config/mode";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "./AuthProvider";

export function RouteGuard({ children }: { children: ReactNode }) {
  const { status, pengguna, galat, cobaMuatUlangAuth } = useAuth();
  const router = useRouter();
  const modeFirebase = MODE_OPERASI === "firebase";
  const belumMasuk = modeFirebase && status === "siap" && pengguna === null;

  useEffect(() => {
    if (belumMasuk) router.replace("/login");
  }, [belumMasuk, router]);

  if (!modeFirebase) return <>{children}</>;

  if (status === "memuat") {
    return (
      <div aria-busy="true" className="mx-auto w-full max-w-md py-6 sm:py-10">
        <Card className="p-6 sm:p-8">
          <p role="status" className="text-sm font-semibold text-ink">
            Memuat sesi…
          </p>
          <div aria-hidden="true" className="mt-5 space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        </Card>
      </div>
    );
  }

  if (status === "galat") {
    return (
      <Card role="alert" className="mx-auto w-full max-w-md p-6 sm:p-8">
        <h1 className="text-lg font-bold tracking-tight text-ink">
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
    );
  }

  if (pengguna === null) {
    return (
      <div aria-busy="true" className="mx-auto w-full max-w-md py-6 sm:py-10">
        <Card className="p-6 sm:p-8">
          <p role="status" className="text-sm font-semibold text-ink">
            Mengalihkan ke halaman masuk…
          </p>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
