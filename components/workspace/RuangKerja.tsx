"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { useParams } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/components/ui/cn";
import { CriteriaTab } from "./CriteriaTab";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { useWorkspace, WorkspaceProvider } from "./WorkspaceProvider";

type TabId = "kriteria" | "alternatif" | "perhitungan";

const DAFTAR_TAB: Array<{ id: TabId; label: string }> = [
  { id: "kriteria", label: "Kriteria & Bobot" },
  { id: "alternatif", label: "Alternatif & Nilai" },
  { id: "perhitungan", label: "Perhitungan & Ranking" },
];

const KONTEN_PLACEHOLDER: Record<
  Exclude<TabId, "kriteria">,
  { judul: string; deskripsi: string }
> = {
  alternatif: {
    judul: "Alternatif & Nilai",
    deskripsi: "Pengelolaan supplier dan matriks nilai belum tersedia pada tahap ini.",
  },
  perhitungan: {
    judul: "Perhitungan & Ranking",
    deskripsi:
      "Perhitungan TOPSIS 8 langkah dan ranking akan tampil setelah kriteria serta nilai supplier tersedia.",
  },
};

export function RuangKerja() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  return (
    <WorkspaceProvider key={id} id={id}>
      <IsiRuangKerja />
    </WorkspaceProvider>
  );
}

function IsiRuangKerja() {
  const { status, galatMuat, cobaMuatUlang } = useWorkspace();
  const [tabAktif, setTabAktif] = useState<TabId>("kriteria");
  const refTab = useRef<Record<TabId, HTMLButtonElement | null>>({
    kriteria: null,
    alternatif: null,
    perhitungan: null,
  });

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
        <h1 className="sr-only">Memuat ruang kerja proyek</h1>
        <p className="sr-only" role="status">
          Memuat ruang kerja proyek…
        </p>
        <Skeleton className="mb-4 h-5 w-36" />
        <Card className="p-5 sm:p-6">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
          <div className="mt-6 flex flex-wrap gap-3 border-t border-rule pt-5">
            <Skeleton className="h-11 w-36 rounded-lg" />
            <Skeleton className="h-11 w-36 rounded-lg" />
            <Skeleton className="h-11 w-40 rounded-lg" />
          </div>
          <Skeleton className="mt-6 h-44 w-full rounded-lg" />
        </Card>
      </div>
    );
  }

  if (status === "galat") {
    return (
      <div>
        <ButtonLink href="/" variant="ghost" size="sm" className="-ml-2 mb-4">
          <span aria-hidden="true">←</span>
          Kembali ke Dasbor
        </ButtonLink>
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <h1 className="font-semibold">Gagal memuat proyek</h1>
            <p className="mt-1 text-sm leading-relaxed text-rose-900">{galatMuat}</p>
          </div>
          <Button variant="secondary" onClick={cobaMuatUlang} className="shrink-0">
            Coba Lagi
          </Button>
        </div>
      </div>
    );
  }

  if (status === "tidakDitemukan") {
    return (
      <Card className="px-6 py-12 sm:px-10 sm:py-16">
        <div className="max-w-xl">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Proyek tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Proyek yang Anda cari tidak ada atau sudah dihapus. Kembali ke dasbor untuk
            memilih proyek lain.
          </p>
          <ButtonLink href="/" variant="secondary" className="mt-6">
            <span aria-hidden="true">←</span>
            Kembali ke Dasbor
          </ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <Link
        href="/"
        className="-ml-2 mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-white hover:text-plum-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        <span aria-hidden="true">←</span>
        Kembali ke Dasbor
      </Link>

      <Card className="overflow-hidden">
        <WorkspaceHeader />

        <div className="border-b border-rule px-5 sm:px-6">
          <div
            role="tablist"
            aria-label="Navigasi ruang kerja proyek"
            className="flex flex-wrap gap-x-5 sm:gap-x-6"
          >
            {DAFTAR_TAB.map((tab, indeks) => {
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
                    "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-0.5 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2",
                    aktif
                      ? "border-plum-700 text-plum-800"
                      : "border-transparent text-ink-soft hover:border-rule-strong hover:text-ink",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "text-xs font-semibold tabular-nums",
                      aktif ? "text-plum-600" : "text-ink-soft",
                    )}
                  >
                    {String(indeks + 1).padStart(2, "0")}
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {DAFTAR_TAB.map((tab) => {
          const aktif = tab.id === tabAktif;
          return (
            <div
              key={tab.id}
              role="tabpanel"
              id={`panel-${tab.id}`}
              aria-labelledby={`tab-${tab.id}`}
              hidden={!aktif}
              className="p-5 sm:p-6 lg:p-8"
            >
              {tab.id === "kriteria" ? (
                <CriteriaTab />
              ) : (
                <PlaceholderTab tab={tab.id} />
              )}
            </div>
          );
        })}
      </Card>

      <UnsavedChangesGuard />
    </div>
  );
}

function PlaceholderTab({ tab }: { tab: Exclude<TabId, "kriteria"> }) {
  const konten = KONTEN_PLACEHOLDER[tab];
  return (
    <div className="max-w-xl">
      <h2 className="text-lg font-semibold tracking-tight text-ink">{konten.judul}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{konten.deskripsi}</p>
    </div>
  );
}
