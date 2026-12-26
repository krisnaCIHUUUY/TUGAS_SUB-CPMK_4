"use client";

import { useId, useMemo } from "react";
import { hitungTopsis } from "@/lib/topsis";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { PrerequisitesChecklist } from "./PrerequisitesChecklist";
import { RankingSummary } from "./RankingSummary";
import { StepAccordion } from "./StepAccordion";

interface PerhitunganTabProps {
  onPindahTab: (tab: "kriteria" | "alternatif") => void;
}

export function PerhitunganTab({ onPindahTab }: PerhitunganTabProps) {
  const { state } = useWorkspace();
  const idLangkah = useId();
  const salinan = state?.salinan ?? null;
  const hasil = useMemo(
    () => (salinan ? hitungTopsis(salinan) : null),
    [salinan],
  );

  if (!state || !hasil) return null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Perhitungan &amp; Ranking
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-soft">
          Hasil TOPSIS dihitung langsung dari salinan kerja proyek. Angka
          ditampilkan 4 desimal dengan titik desimal, sedangkan perhitungan
          internal memakai presisi penuh.
        </p>
      </div>

      {state.dirty ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
        >
          Perhitungan memakai perubahan yang belum disimpan.
        </p>
      ) : null}

      {hasil.siap ? (
        <>
          <RankingSummary hasil={hasil} />

          <section aria-labelledby={idLangkah}>
            <h3
              id={idLangkah}
              className="text-base font-semibold tracking-tight text-ink"
            >
              Langkah Perhitungan TOPSIS
            </h3>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-soft">
              Delapan kartu langkah di bawah awalnya tertutup. Buka satu per
              satu untuk memeriksa tabel, rumus, dan substitusi angka tiap
              sel atau baris.
            </p>
            <div className="mt-3 space-y-3">
              {hasil.langkah.map((langkah) => (
                <StepAccordion key={langkah.nomor} langkah={langkah} />
              ))}
            </div>
          </section>
        </>
      ) : (
        <PrerequisitesChecklist
          hasil={hasil.prasyarat}
          onPindahTab={onPindahTab}
        />
      )}
    </div>
  );
}
