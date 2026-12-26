"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { useWorkspace } from "./WorkspaceProvider";

export function WorkspaceHeader() {
  const { state, simpan } = useWorkspace();
  if (!state) return null;

  const { salinan, dirty, sedangMenyimpan, galatSimpan } = state;

  return (
    <div className="border-b border-rule">
      <div className="flex flex-col gap-5 px-5 py-6 sm:px-6 sm:py-7 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {salinan.nama}
          </h1>
          <p className="mt-2 max-w-2xl whitespace-pre-line break-words text-sm leading-relaxed text-ink-soft">
            {salinan.deskripsi || "Belum ada deskripsi untuk proyek ini."}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "flex items-center gap-2 text-sm font-medium",
              dirty ? "text-amber-900" : "text-sage-700",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                dirty ? "bg-amber-600" : "bg-sage-700",
              )}
            />
            {dirty ? "Perubahan belum tersimpan" : "Semua perubahan tersimpan"}
          </p>
          <Button
            onClick={() => void simpan()}
            disabled={!dirty || sedangMenyimpan}
            className="w-full sm:w-auto"
          >
            {sedangMenyimpan ? "Menyimpan…" : "Simpan Perubahan"}
          </Button>
        </div>
      </div>

      {galatSimpan ? (
        <div
          role="alert"
          className="mx-5 mb-5 flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950 sm:mx-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="break-words leading-relaxed">
            <span className="font-semibold">Gagal menyimpan perubahan.</span>{" "}
            {galatSimpan} Perubahan Anda masih ada di editor; coba simpan lagi.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void simpan()}
            disabled={sedangMenyimpan}
            className="shrink-0"
          >
            Coba Lagi
          </Button>
        </div>
      ) : null}
    </div>
  );
}
