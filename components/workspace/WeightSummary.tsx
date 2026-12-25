"use client";

import { useId } from "react";
import { AlertTriangle } from "lucide-react";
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
      className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
    >
      <h3 id={idJudul} className="text-sm font-semibold text-slate-950">
        Ringkasan Bobot
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">
        Total B = Σbⱼ dan bobot relatif wⱼ = bⱼ / B diperbarui langsung saat
        bobot diketik.
      </p>

      {kriteria.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-white px-4 py-5 text-sm text-slate-600">
          Belum ada kriteria untuk dihitung.
        </p>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full min-w-[300px] text-left text-sm">
              <caption className="sr-only">
                Ringkasan bobot mentah dan bobot relatif tiap kriteria
              </caption>
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    Kriteria
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 text-right font-semibold"
                  >
                    bⱼ
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 text-right font-semibold"
                  >
                    wⱼ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.baris.map((item) => (
                  <tr
                    key={item.id}
                    className={cn(!item.valid && "bg-rose-50/70")}
                  >
                    <th
                      scope="row"
                      className="max-w-[11rem] break-words px-3 py-2.5 text-left font-medium text-slate-800"
                    >
                      {item.nama.trim() || "(tanpa nama)"}
                    </th>
                    <td
                      className={cn(
                        "whitespace-nowrap px-3 py-2.5 text-right tabular-nums",
                        item.valid
                          ? "text-slate-800"
                          : "font-semibold text-rose-700",
                      )}
                    >
                      {item.valid ? formatEmpatDesimal(item.bobot) : "tidak valid"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-slate-800">
                      {item.bobotRelatif !== null
                        ? formatEmpatDesimal(item.bobotRelatif)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50/80">
                <tr>
                  <th
                    scope="row"
                    className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    Total B
                  </th>
                  <td
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums",
                      hasil.total === null ? "text-rose-700" : "text-slate-950",
                    )}
                  >
                    {hasil.total !== null ? formatEmpatDesimal(hasil.total) : "—"}
                  </td>
                  <td className="px-3 py-2.5" />
                </tr>
              </tfoot>
            </table>
          </div>

          {hasil.peringatanTotal ? (
            <p
              role="status"
              className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{hasil.peringatanTotal}</span>
            </p>
          ) : null}

          {hasil.pesanGalat ? (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-relaxed text-rose-900"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{hasil.pesanGalat}</span>
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
