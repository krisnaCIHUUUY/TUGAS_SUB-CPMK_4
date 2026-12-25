"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calculator,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import type { Proyek } from "@/lib/domain/proyek";
import { getRepositori } from "@/lib/storage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/components/ui/cn";

type StatusRuangKerja = "memuat" | "siap" | "tidakDitemukan" | "galat";
type TabId = "kriteria" | "alternatif" | "perhitungan";

const DAFTAR_TAB: Array<{ id: TabId; label: string; ikon: typeof BookOpen }> = [
  { id: "kriteria", label: "Kriteria & Bobot", ikon: BookOpen },
  { id: "alternatif", label: "Alternatif & Nilai", ikon: Users },
  { id: "perhitungan", label: "Perhitungan & Ranking", ikon: Calculator },
];

const KONTEN_TAB: Record<
  TabId,
  { judul: string; deskripsi: string; ikon: typeof BookOpen }
> = {
  kriteria: {
    judul: "Kriteria & Bobot",
    deskripsi: "Pengelolaan kriteria dan bobot belum tersedia pada tahap ini.",
    ikon: BookOpen,
  },
  alternatif: {
    judul: "Alternatif & Nilai",
    deskripsi: "Pengelolaan supplier dan matriks nilai belum tersedia pada tahap ini.",
    ikon: Users,
  },
  perhitungan: {
    judul: "Perhitungan & Ranking",
    deskripsi:
      "Perhitungan TOPSIS 8 langkah dan ranking akan tampil setelah kriteria serta nilai supplier tersedia.",
    ikon: Calculator,
  },
};

export function RuangKerja() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const [status, setStatus] = useState<StatusRuangKerja>("memuat");
  const [proyek, setProyek] = useState<Proyek | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);
  const [tabAktif, setTabAktif] = useState<TabId>("kriteria");
  const refTab = useRef<Record<TabId, HTMLButtonElement | null>>({
    kriteria: null,
    alternatif: null,
    perhitungan: null,
  });

  useEffect(() => {
    let unsubscribe = () => {};

    try {
      const repo = getRepositori();
      unsubscribe = repo.langgananProyek(
        id,
        (item) => {
          if (item === null) {
            setProyek(null);
            setStatus("tidakDitemukan");
          } else {
            setProyek(item);
            setStatus("siap");
          }
          setGalat(null);
        },
        (e) => {
          setGalat(e.message);
          setStatus("galat");
        },
      );
    } catch (e) {
      const pesan = e instanceof Error ? e.message : "Terjadi kesalahan yang tidak diketahui.";
      queueMicrotask(() => {
        setGalat(pesan);
        setStatus("galat");
      });
    }

    return () => unsubscribe();
  }, [id, percobaan]);

  function pindahTabDenganKeyboard(event: KeyboardEvent<HTMLButtonElement>, indeks: number) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") {
      return;
    }
    event.preventDefault();
    let indeksBaru = indeks;
    if (event.key === "ArrowRight") indeksBaru = (indeks + 1) % DAFTAR_TAB.length;
    if (event.key === "ArrowLeft") indeksBaru = (indeks - 1 + DAFTAR_TAB.length) % DAFTAR_TAB.length;
    if (event.key === "Home") indeksBaru = 0;
    if (event.key === "End") indeksBaru = DAFTAR_TAB.length - 1;
    const tabBaru = DAFTAR_TAB[indeksBaru].id;
    setTabAktif(tabBaru);
    refTab.current[tabBaru]?.focus();
  }

  if (status === "memuat") {
    return (
      <div aria-busy="true">
        <p className="sr-only" role="status">
          Memuat ruang kerja proyek…
        </p>
        <Skeleton className="mb-4 h-5 w-32" />
        <Card className="p-5 sm:p-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-3 h-8 w-2/3" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
          <div className="mt-6 flex gap-3 border-t border-slate-100 pt-5">
            <Skeleton className="h-11 w-36 rounded-xl" />
            <Skeleton className="h-11 w-36 rounded-xl" />
            <Skeleton className="h-11 w-40 rounded-xl" />
          </div>
          <Skeleton className="mt-5 h-44 w-full rounded-xl" />
        </Card>
      </div>
    );
  }

  if (status === "galat") {
    return (
      <div>
        <ButtonLink href="/" variant="ghost" size="sm" className="-ml-3 mb-4">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Dasbor
        </ButtonLink>
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Gagal memuat proyek</p>
              <p className="mt-0.5 text-sm text-rose-800">{galat}</p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setStatus("memuat");
              setGalat(null);
              setPercobaan((nilai) => nilai + 1);
            }}
            className="shrink-0"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </Button>
        </div>
      </div>
    );
  }

  if (status === "tidakDitemukan" || proyek === null) {
    return (
      <Card className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Search className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-slate-950">
          Proyek tidak ditemukan
        </h1>
        <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-600">
          Proyek yang Anda cari tidak ada atau sudah dihapus. Kembali ke dasbor untuk
          memilih proyek lain.
        </p>
        <ButtonLink href="/" className="mt-5">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Dasbor
        </ButtonLink>
      </Card>
    );
  }

  const konten = KONTEN_TAB[tabAktif];
  const IkonKonten = konten.ikon;

  return (
    <div>
      <Link
        href="/"
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Dasbor
      </Link>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 bg-gradient-to-r from-white to-violet-50/70 px-5 py-5 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
            Ruang Kerja Proyek
          </p>
          <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {proyek.nama}
          </h1>
          <p className="mt-1.5 max-w-3xl whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
            {proyek.deskripsi || "Belum ada deskripsi untuk proyek ini."}
          </p>
        </div>

        <div className="border-b border-slate-200 px-2 pt-2 sm:px-4">
          <div
            role="tablist"
            aria-label="Navigasi ruang kerja proyek"
            className="flex gap-1 overflow-x-auto"
          >
            {DAFTAR_TAB.map((tab, indeks) => {
              const Ikon = tab.ikon;
              const aktif = tab.id === tabAktif;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    refTab.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={aktif}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={aktif ? 0 : -1}
                  onClick={() => setTabAktif(tab.id)}
                  onKeyDown={(event) => pindahTabDenganKeyboard(event, indeks)}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-t-xl border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500",
                    aktif
                      ? "border-violet-600 bg-violet-50/60 text-violet-800"
                      : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  )}
                >
                  <Ikon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`panel-${tabAktif}`}
          aria-labelledby={`tab-${tabAktif}`}
          className="p-5 sm:p-6"
        >
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <IkonKonten className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-950">{konten.judul}</h2>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-600">
              {konten.deskripsi}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
