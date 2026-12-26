"use client";

import type { HasilPrasyaratPerhitungan } from "@/lib/domain/kelengkapan";
import { Button } from "@/components/ui/Button";

interface PrerequisitesChecklistProps {
  hasil: HasilPrasyaratPerhitungan;
  onPindahTab: (tab: "kriteria" | "alternatif") => void;
}

export function PrerequisitesChecklist({
  hasil,
  onPindahTab,
}: PrerequisitesChecklistProps) {
  return (
    <div>
      <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
        Perhitungan dan ranking TOPSIS baru tersedia setelah prasyarat berikut
        terpenuhi. Tidak ada ranking parsial yang ditampilkan.
      </p>
      <ol className="mt-5 space-y-3">
        {hasil.kekurangan.map((item, indeks) => (
          <li
            key={item.jenis}
            className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold tabular-nums text-amber-950"
              >
                {indeks + 1}
              </span>
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-ink">
                  {item.judul}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                  {item.detail}
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPindahTab(item.tujuanTab)}
              className="shrink-0"
            >
              {item.tujuanTab === "kriteria"
                ? "Buka Kriteria & Bobot"
                : "Buka Alternatif & Nilai"}
            </Button>
          </li>
        ))}
      </ol>
    </div>
  );
}
