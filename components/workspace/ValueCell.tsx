"use client";

import { useId, type KeyboardEvent } from "react";
import {
  apakahNilaiValid,
  kunciSelNilai,
} from "@/lib/domain/nilai";
import type { Kriteria, Supplier } from "@/lib/domain/proyek";
import { cn } from "@/components/ui/cn";
import { useWorkspace } from "./WorkspaceProvider";

interface ValueCellProps {
  supplier: Supplier;
  kriteria: Kriteria;
  baris: number;
  kolom: number;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export function ValueCell({
  supplier,
  kriteria,
  baris,
  kolom,
  onKeyDown,
}: ValueCellProps) {
  const { state, ketikNilai, rapikanNilai } = useWorkspace();
  const idInput = useId();
  const idGalat = `${idInput}-galat`;

  if (!state) return null;

  const kunci = kunciSelNilai(supplier.id, kriteria.id);
  const draft = state.draftNilai[kunci];
  const nilaiTersimpan = supplier.nilai[kriteria.id];
  const adaNilai =
    Object.prototype.hasOwnProperty.call(supplier.nilai, kriteria.id) &&
    apakahNilaiValid(nilaiTersimpan);
  const teks = draft ? draft.teks : adaNilai ? String(nilaiTersimpan) : "";
  const pesan = draft?.pesan ?? null;
  const kosong = pesan === null && teks.trim().length === 0;

  return (
    <div>
      <input
        id={idInput}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-label={`Nilai ${kriteria.nama} untuk ${supplier.nama}`}
        aria-invalid={pesan ? true : undefined}
        aria-describedby={pesan ? idGalat : undefined}
        data-baris={baris}
        data-kolom={kolom}
        value={teks}
        placeholder="belum diisi"
        onChange={(event) =>
          ketikNilai(supplier.id, kriteria.id, event.target.value)
        }
        onBlur={() => rapikanNilai(supplier.id, kriteria.id)}
        onKeyDown={onKeyDown}
        className={cn(
          "min-h-11 w-full min-w-28 rounded-lg border bg-white px-2.5 py-2 text-sm text-ink tabular-nums outline-none transition-colors placeholder:text-xs placeholder:font-medium placeholder:text-ochre-700 focus-visible:ring-2",
          pesan
            ? "border-rose-500 focus-visible:border-rose-600 focus-visible:ring-rose-200"
            : kosong
              ? "border-ochre-100 bg-ochre-50/50 focus-visible:border-plum-600 focus-visible:ring-plum-200"
              : "border-rule-strong focus-visible:border-plum-600 focus-visible:ring-plum-200",
        )}
      />
      {pesan ? (
        <p
          id={idGalat}
          role="alert"
          className="mt-1 max-w-40 text-xs font-medium leading-snug text-rose-700"
        >
          {pesan}
        </p>
      ) : null}
    </div>
  );
}
