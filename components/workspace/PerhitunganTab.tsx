"use client";

import { periksaPrasyaratPerhitungan } from "@/lib/domain/kelengkapan";
import { PrerequisitesChecklist } from "./PrerequisitesChecklist";
import { useWorkspace } from "./WorkspaceProvider";

interface PerhitunganTabProps {
  onPindahTab: (tab: "kriteria" | "alternatif") => void;
}

export function PerhitunganTab({ onPindahTab }: PerhitunganTabProps) {
  const { state } = useWorkspace();
  if (!state) return null;

  const hasil = periksaPrasyaratPerhitungan(state.salinan);

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-ink">
        Perhitungan &amp; Ranking
      </h2>

      {state.dirty ? (
        <p
          role="status"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
        >
          Perhitungan memakai perubahan yang belum disimpan.
        </p>
      ) : null}

      <div className="mt-4">
        {hasil.siap ? (
          <div className="max-w-2xl rounded-lg border border-sage-100 bg-sage-50 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-sage-800">
              Prasyarat perhitungan sudah lengkap
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {hasil.jumlahKriteria} kriteria dan {hasil.jumlahSupplier}{" "}
              supplier siap dihitung. Mesin TOPSIS 8 langkah beserta ranking
              akan diaktifkan pada tahap implementasi berikutnya, sehingga
              belum ada angka hasil yang ditampilkan di sini.
            </p>
          </div>
        ) : (
          <PrerequisitesChecklist hasil={hasil} onPindahTab={onPindahTab} />
        )}
      </div>
    </div>
  );
}
