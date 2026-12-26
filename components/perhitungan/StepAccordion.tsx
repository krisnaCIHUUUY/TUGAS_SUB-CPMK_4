"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { LangkahTopsis } from "@/lib/topsis/types";
import { cn } from "@/components/ui/cn";
import { StepTable } from "./StepTable";

interface StepAccordionProps {
  langkah: LangkahTopsis;
}

export function StepAccordion({ langkah }: StepAccordionProps) {
  const [terbuka, setTerbuka] = useState(false);
  const idDasar = useId();
  const idTombol = `${idDasar}-tombol`;
  const idPanel = `${idDasar}-panel`;

  return (
    <section className="rounded-xl border border-rule bg-white">
      <h4>
        <button
          id={idTombol}
          type="button"
          aria-expanded={terbuka}
          aria-controls={idPanel}
          onClick={() => setTerbuka((nilai) => !nilai)}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-plum-50/60 active:bg-plum-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-plum-600 sm:px-5"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="shrink-0 text-xs font-semibold tabular-nums text-plum-600"
            >
              {String(langkah.nomor).padStart(2, "0")}
            </span>
            <span className="min-w-0 break-words text-sm font-semibold text-ink">
              {langkah.judul}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0 text-ink-soft transition-transform",
              terbuka && "rotate-180",
            )}
          />
        </button>
      </h4>

      <div
        id={idPanel}
        role="region"
        aria-labelledby={idTombol}
        hidden={!terbuka}
        className="border-t border-rule px-4 py-4 sm:px-5"
      >
        <p className="text-xs font-semibold text-ink-soft">Rumus</p>
        <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-ink">
          {langkah.rumus}
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          {langkah.keterangan}
        </p>

        <div className="mt-4">
          <StepTable tabel={langkah.tabel} />
        </div>

        {langkah.catatan.length > 0 ? (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950">
            <p className="text-xs font-semibold">Catatan langkah</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed">
              {langkah.catatan.map((catatan) => (
                <li key={catatan}>{catatan}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
