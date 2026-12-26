"use client";

import { useId } from "react";
import { hitungRingkasanBobot } from "@/lib/domain/bobot";
import { cn } from "@/components/ui/cn";

interface KriteriaRingkasan {
  id: string;
  nama: string;
  bobot: number;
}

interface WeightSummaryProps {
  kriteria: readonly KriteriaRingkasan[];
}

export function formatEmpatDesimal(nilai: number): string {
  return nilai.toFixed(4);
}

export function WeightSummary({ kriteria }: WeightSummaryProps) {
  const idJudul = useId();
  const hasil = hitungRingkasanBobot(kriteria);

  return (
    <section
      aria-labelledby={idJudul}
      className="rounded-lg border border-rule bg-plum-50/50 p-4 sm:p-5"
    >
      <h2 id={idJudul} className="text-sm font-semibold text-ink">
        Ringkasan Bobot
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        Total B = Σbⱼ dan bobot relatif wⱼ = bⱼ / B diperbarui langsung saat
        bobot diketik.
      </p>

      {kriteria.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          Belum ada kriteria untuk dihitung.
        </p>
      ) : (
        <>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Ringkasan bobot mentah dan bobot relatif tiap kriteria
              </caption>
              <thead className="border-b border-rule-strong/60 text-xs text-ink-soft">
                <tr>
                  <th scope="col" className="py-2 pr-2 font-semibold">
                    Kriteria
                  </th>
                  <th scope="col" className="py-2 pl-2 text-right font-semibold">
                    bⱼ
                  </th>
                  <th scope="col" className="py-2 pl-2 text-right font-semibold">
                    wⱼ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {hasil.baris.map((item) => (
                  <tr key={item.id} className={cn(!item.valid && "bg-rose-50/70")}>
                    <th
                      scope="row"
                      className="max-w-[11rem] break-words py-2.5 pr-2 text-left font-medium text-ink"
                    >
                      {item.nama.trim() || "(tanpa nama)"}
                    </th>
                    <td
                      className={cn(
                        "whitespace-nowrap py-2.5 pl-2 text-right tabular-nums",
                        item.valid ? "text-ink" : "font-semibold text-rose-700",
                      )}
                    >
                      {item.valid ? formatEmpatDesimal(item.bobot) : "tidak valid"}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pl-2 text-right tabular-nums text-ink">
                      {item.bobotRelatif !== null ? (
                        formatEmpatDesimal(item.bobotRelatif)
                      ) : (
                        <>
                          <span aria-hidden="true">-</span>
                          <span className="sr-only">belum tersedia</span>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-rule-strong/60">
                <tr>
                  <th
                    scope="row"
                    className="py-2.5 pr-2 text-left text-xs font-semibold text-ink"
                  >
                    Total B
                  </th>
                  <td
                    className={cn(
                      "whitespace-nowrap py-2.5 pl-2 text-right font-semibold tabular-nums",
                      hasil.total === null ? "text-rose-700" : "text-ink",
                    )}
                  >
                    {hasil.total !== null ? (
                      formatEmpatDesimal(hasil.total)
                    ) : (
                      <>
                        <span aria-hidden="true">-</span>
                        <span className="sr-only">belum tersedia</span>
                      </>
                    )}
                  </td>
                  <td className="py-2.5" />
                </tr>
              </tfoot>
            </table>
          </div>

          {hasil.peringatanTotal ? (
            <p
              role="status"
              className="mt-3 border-l-2 border-amber-600 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950"
            >
              {hasil.peringatanTotal}
            </p>
          ) : null}

          {hasil.pesanGalat ? (
            <p
              role="alert"
              className="mt-3 border-l-2 border-rose-600 bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-950"
            >
              {hasil.pesanGalat}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
