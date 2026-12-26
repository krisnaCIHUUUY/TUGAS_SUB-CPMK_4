import type { TabelLangkah } from "@/lib/topsis/types";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";

interface StepTableProps {
  tabel: TabelLangkah;
}

export function StepTable({ tabel }: StepTableProps) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border border-rule">
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <caption className="sr-only">{tabel.keterangan}</caption>
        <thead className="border-b border-rule-strong/60 bg-plum-50/50 text-xs text-ink-soft">
          <tr>
            <th
              scope="col"
              className="px-3 py-2.5 text-left align-bottom font-semibold"
            >
              {tabel.judulKolomBaris}
            </th>
            {tabel.kolom.map((kolom) => (
              <th
                key={kolom.kunci}
                scope="col"
                className={cn(
                  "px-3 py-2.5 align-bottom font-semibold",
                  kolom.rata === "kanan" ? "text-right" : "text-left",
                )}
              >
                <span className="block whitespace-nowrap">{kolom.label}</span>
                {kolom.tipe ? (
                  <Badge variant={kolom.tipe} className="mt-1">
                    {kolom.tipe === "benefit" ? "Benefit" : "Cost"}
                  </Badge>
                ) : null}
                {kolom.keterangan ? (
                  <span className="mt-1 block max-w-[16rem] whitespace-normal text-[11px] font-medium leading-snug text-ink-soft">
                    {kolom.keterangan}
                  </span>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {tabel.baris.map((baris) => (
            <tr
              key={baris.kunci}
              className={cn(baris.peringatan && "bg-amber-50/40")}
            >
              <th
                scope="row"
                className="max-w-[13rem] break-words px-3 py-2.5 text-left align-top font-medium text-ink"
              >
                {baris.kepala}
                {baris.subkepala ? (
                  <span className="mt-0.5 block text-xs font-normal text-ink-soft">
                    {baris.subkepala}
                  </span>
                ) : null}
              </th>
              {baris.sel.map((sel, indeks) => {
                const kolom = tabel.kolom[indeks];
                const rataKanan = kolom?.rata === "kanan";
                return (
                  <td
                    key={kolom?.kunci ?? indeks}
                    className={cn(
                      "px-3 py-2.5 align-top",
                      rataKanan ? "text-right" : "text-left",
                      sel.peringatan && "bg-amber-50/70",
                    )}
                  >
                    <span
                      className={cn(
                        "block whitespace-nowrap tabular-nums",
                        sel.peringatan && "font-semibold text-amber-950",
                      )}
                    >
                      {sel.teks}
                    </span>
                    {sel.substitusi ? (
                      <span className="mt-1 block max-w-[20rem] whitespace-normal break-words text-left text-xs font-normal leading-snug text-ink-soft tabular-nums">
                        {sel.substitusi}
                      </span>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        {tabel.kaki && tabel.kaki.length > 0 ? (
          <tfoot className="border-t border-rule-strong/60 bg-plum-50/30">
            {tabel.kaki.map((baris) => (
              <tr key={baris.kepala}>
                <th
                  scope="row"
                  className="px-3 py-2.5 text-left text-xs font-semibold text-ink"
                >
                  {baris.kepala}
                </th>
                {tabel.kolom.map((kolom, indeks) => (
                  <td
                    key={kolom.kunci}
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 text-xs font-semibold tabular-nums text-ink",
                      kolom.rata === "kanan" ? "text-right" : "text-left",
                    )}
                  >
                    {baris.sel[indeks] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
