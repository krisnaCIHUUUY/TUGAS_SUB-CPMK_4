"use client";

import { useId } from "react";
import type { HasilTopsisSiap } from "@/lib/topsis/types";
import { formatEmpatDesimal } from "@/lib/format/angka";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";

interface RankingSummaryProps {
  hasil: HasilTopsisSiap;
}

export function RankingSummary({ hasil }: RankingSummaryProps) {
  const idJudul = useId();
  const adaSeri = hasil.ranking.some((baris) => baris.seri);

  return (
    <Card className="p-5 sm:p-6">
      <section aria-labelledby={idJudul}>
        <h3
          id={idJudul}
          className="text-base font-semibold tracking-tight text-ink"
        >
          Ringkasan Ranking Akhir
        </h3>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {hasil.ringkasan.jumlahKriteria} kriteria dan{" "}
          {hasil.ringkasan.jumlahSupplier} supplier dihitung dengan nilai
          preferensi Vᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ). Total bobot B ={" "}
          {formatEmpatDesimal(hasil.ringkasan.totalBobot)}.
        </p>

        <div className="mt-4 overflow-x-auto rounded-lg border border-rule">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Ranking akhir supplier berdasarkan nilai preferensi V
            </caption>
            <thead className="border-b border-rule-strong/60 bg-plum-50/50 text-xs text-ink-soft">
              <tr>
                <th
                  scope="col"
                  className="w-24 px-3 py-2.5 text-right font-semibold"
                >
                  Peringkat
                </th>
                <th scope="col" className="px-3 py-2.5 font-semibold">
                  Supplier
                </th>
                <th
                  scope="col"
                  className="px-3 py-2.5 text-right font-semibold"
                >
                  Nilai Vᵢ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {hasil.ranking.map((baris) => (
                <tr
                  key={baris.supplierId}
                  className={cn(baris.peringkat === 1 && "bg-plum-50/40")}
                >
                  <td
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums",
                      baris.peringkat === 1 ? "text-plum-800" : "text-ink",
                    )}
                  >
                    {baris.peringkat}
                  </td>
                  <th
                    scope="row"
                    className="break-words px-3 py-2.5 text-left font-semibold text-ink"
                  >
                    {baris.nama}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-ink">
                    {formatEmpatDesimal(baris.nilaiV)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {adaSeri ? (
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">
            Nilai Vᵢ yang sama persis memperoleh peringkat yang sama dan
            diurutkan menurut nama supplier menaik.
          </p>
        ) : null}

        {hasil.peringatan.length > 0 ? (
          <div
            role="status"
            className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950"
          >
            <p className="text-sm font-semibold">Peringatan Perhitungan</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed">
              {hasil.peringatan.map((peringatan) => (
                <li key={`${peringatan.jenis}-${peringatan.pesan}`}>
                  {peringatan.pesan}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </Card>
  );
}
