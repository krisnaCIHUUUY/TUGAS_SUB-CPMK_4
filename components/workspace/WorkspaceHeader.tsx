"use client";

import { AlertTriangle, Loader2, RefreshCw, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { useWorkspace } from "./WorkspaceProvider";

export function WorkspaceHeader() {
  const { state, simpan } = useWorkspace();
  if (!state) return null;

  const { salinan, dirty, sedangMenyimpan, galatSimpan } = state;

  return (
    <div className="border-b border-slate-200 bg-gradient-to-r from-white to-violet-50/70">
      <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
            Ruang Kerja Proyek
          </p>
          <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {salinan.nama}
          </h1>
          <p className="mt-1.5 max-w-3xl whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
            {salinan.deskripsi || "Belum ada deskripsi untuk proyek ini."}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "text-sm font-medium",
              dirty ? "text-amber-800" : "text-emerald-700",
            )}
          >
            {dirty
              ? "Perubahan belum tersimpan"
              : "Semua perubahan tersimpan"}
          </p>
          <Button
            onClick={() => void simpan()}
            disabled={!dirty || sedangMenyimpan}
            className="w-full sm:w-auto"
          >
            {sedangMenyimpan ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {sedangMenyimpan ? "Menyimpan…" : "Simpan Perubahan"}
          </Button>
        </div>
      </div>

      {galatSimpan ? (
        <div
          role="alert"
          className="mx-5 mb-5 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 sm:mx-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p className="break-words">
              <span className="font-semibold">Gagal menyimpan perubahan.</span>{" "}
              {galatSimpan} Perubahan Anda masih ada di editor; coba simpan lagi.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void simpan()}
            disabled={sedangMenyimpan}
            className="shrink-0"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </Button>
        </div>
      ) : null}
    </div>
  );
}
