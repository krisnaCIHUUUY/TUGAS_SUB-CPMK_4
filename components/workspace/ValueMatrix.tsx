"use client";

import { useRef, type KeyboardEvent } from "react";
import { pindahSel, type ArahNavigasiSel } from "@/lib/domain/nilai";
import { Badge } from "@/components/ui/Badge";
import { CompletenessBadge } from "./CompletenessBadge";
import { ValueCell } from "./ValueCell";
import { formatEmpatDesimal } from "./WeightSummary";
import { useWorkspace } from "./WorkspaceProvider";

const ARAH_PANAH: Partial<Record<string, ArahNavigasiSel>> = {
  ArrowRight: "kanan",
  ArrowLeft: "kiri",
  ArrowDown: "bawah",
  ArrowUp: "atas",
};

export function ValueMatrix() {
  const { state } = useWorkspace();
  const refTabel = useRef<HTMLTableElement>(null);

  if (!state) return null;
  const { kriteria, alternatif } = state.salinan;

  function fokusSel(baris: number, kolom: number) {
    const input = refTabel.current?.querySelector<HTMLInputElement>(
      `input[data-baris="${baris}"][data-kolom="${kolom}"]`,
    );
    input?.focus();
    input?.select();
  }

  function tanganiTombol(
    event: KeyboardEvent<HTMLInputElement>,
    baris: number,
    kolom: number,
  ) {
    const arah = ARAH_PANAH[event.key];
    let tujuan: { baris: number; kolom: number } | null = null;

    if (arah) {
      tujuan = pindahSel(
        { baris, kolom },
        arah,
        alternatif.length,
        kriteria.length,
      );
    } else if (event.key === "Enter") {
      if (baris === alternatif.length - 1) {
        event.preventDefault();
        event.currentTarget.blur();
        return;
      }
      tujuan = pindahSel(
        { baris, kolom },
        "bawah",
        alternatif.length,
        kriteria.length,
      );
    }

    if (!tujuan) return;
    event.preventDefault();
    fokusSel(tujuan.baris, tujuan.kolom);
  }

  return (
    <div
      role="region"
      aria-label="Tabel matriks nilai supplier, dapat digulir horizontal"
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-rule bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2"
    >
      <table
        ref={refTabel}
        className="w-full min-w-max border-collapse text-left text-sm"
      >
        <caption className="sr-only">
          Matriks nilai supplier per kriteria. Kolom mengikuti urutan kriteria
          dan baris mengikuti urutan supplier.
        </caption>
        <thead>
          <tr className="border-b border-rule bg-plum-50/70 align-top">
            <th
              scope="col"
              className="sticky left-0 z-10 min-w-44 border-r border-rule bg-plum-50 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-ink-soft"
            >
              Supplier
            </th>
            {kriteria.map((item) => (
              <th key={item.id} scope="col" className="min-w-40 px-3 py-3">
                <span className="block break-words text-sm font-semibold text-ink">
                  {item.nama}
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant={item.tipe}>
                    {item.tipe === "benefit" ? "Benefit" : "Cost"}
                  </Badge>
                  <span className="text-xs font-medium text-ink-soft">
                    Bobot bⱼ{" "}
                    <span className="font-semibold tabular-nums text-ink">
                      {formatEmpatDesimal(item.bobot)}
                    </span>
                  </span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {alternatif.map((supplier, baris) => (
            <tr key={supplier.id}>
              <th
                scope="row"
                className="sticky left-0 z-10 border-r border-rule bg-white px-3 py-3 align-top font-medium text-ink"
              >
                <span className="block break-words">{supplier.nama}</span>
                <span className="mt-1.5 inline-flex">
                  <CompletenessBadge supplier={supplier} kriteria={kriteria} />
                </span>
              </th>
              {kriteria.map((item, kolom) => (
                <td key={item.id} className="px-2.5 py-2.5 align-top">
                  <ValueCell
                    supplier={supplier}
                    kriteria={item}
                    baris={baris}
                    kolom={kolom}
                    onKeyDown={(event) => tanganiTombol(event, baris, kolom)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
