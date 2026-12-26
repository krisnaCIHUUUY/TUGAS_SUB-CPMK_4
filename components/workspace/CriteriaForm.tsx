"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  apakahTipeKriteria,
  bacaBobot,
  validasiKriteria,
  type KriteriaInput,
} from "@/lib/domain/kriteria";
import type { Kriteria, TipeKriteria } from "@/lib/domain/proyek";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/components/ui/cn";

export interface DraftKriteria {
  nama: string;
  tipe: TipeKriteria;
  bobot: string;
}

interface CriteriaFormProps {
  mode: "tambah" | "ubah";
  draft: DraftKriteria;
  onDraftChange: (draft: DraftKriteria) => void;
  kriteria: readonly Kriteria[];
  idDikecualikan?: string;
  onSimpan: (input: KriteriaInput) => void;
  onBatal: () => void;
}

const kelasSelect =
  "min-h-11 w-full rounded-lg border border-rule-strong bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors focus-visible:border-plum-600 focus-visible:ring-2 focus-visible:ring-plum-200";

export function CriteriaForm({
  mode,
  draft,
  onDraftChange,
  kriteria,
  idDikecualikan,
  onSimpan,
  onBatal,
}: CriteriaFormProps) {
  const idJudul = useId();
  const idTipe = useId();
  const idGalatTipe = `${idTipe}-galat`;
  const idPetunjukTipe = `${idTipe}-petunjuk`;
  const refNama = useRef<HTMLInputElement>(null);
  const refBobot = useRef<HTMLInputElement>(null);
  const [tersentuh, setTersentuh] = useState({ nama: false, bobot: false });

  const bobot = bacaBobot(draft.bobot);
  const hasil = validasiKriteria(
    { nama: draft.nama, tipe: draft.tipe, bobot },
    kriteria,
    idDikecualikan,
  );
  const galatNama = tersentuh.nama ? hasil.errors.nama : undefined;
  const galatBobot = tersentuh.bobot ? hasil.errors.bobot : undefined;

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTersentuh({ nama: true, bobot: true });
    if (!hasil.valid) {
      if (hasil.errors.nama) refNama.current?.focus();
      else if (hasil.errors.bobot) refBobot.current?.focus();
      return;
    }
    onSimpan({ nama: draft.nama, tipe: draft.tipe, bobot });
  }

  return (
    <section
      aria-labelledby={idJudul}
      className="-mx-5 -mt-5 mb-6 border-b border-rule bg-plum-50/60 px-5 py-5 sm:-mx-6 sm:-mt-6 sm:px-6 sm:py-6 lg:-mx-8 lg:-mt-8 lg:px-8"
    >
      <h2 id={idJudul} className="text-sm font-semibold text-ink">
        {mode === "tambah" ? "Tambah Kriteria" : "Ubah Kriteria"}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        {mode === "tambah"
          ? "Isi nama, tipe, dan bobot kriteria. ID kriteria baru dibuat otomatis."
          : "ID kriteria tetap sama saat nama, tipe, atau bobot diubah, sehingga nilai supplier tetap terhubung."}
      </p>

      <form onSubmit={kirim} noValidate className="mt-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,230px)_minmax(0,190px)]">
          <Input
            ref={refNama}
            containerClassName="sm:col-span-2 lg:col-span-1"
            label="Nama Kriteria"
            required
            autoFocus
            autoComplete="off"
            value={draft.nama}
            error={galatNama}
            onChange={(event) => {
              onDraftChange({ ...draft, nama: event.target.value });
              setTersentuh((sebelumnya) => ({ ...sebelumnya, nama: true }));
            }}
            onBlur={() =>
              setTersentuh((sebelumnya) => ({ ...sebelumnya, nama: true }))
            }
          />

          <div className="space-y-1.5">
            <label
              htmlFor={idTipe}
              className="block text-sm font-medium text-ink"
            >
              Tipe
            </label>
            <select
              id={idTipe}
              value={draft.tipe}
              aria-invalid={hasil.errors.tipe ? true : undefined}
              aria-describedby={
                hasil.errors.tipe ? idGalatTipe : idPetunjukTipe
              }
              onChange={(event) =>
                onDraftChange({
                  ...draft,
                  tipe: apakahTipeKriteria(event.target.value)
                    ? event.target.value
                    : draft.tipe,
                })
              }
              className={cn(
                kelasSelect,
                hasil.errors.tipe &&
                  "border-rose-500 focus-visible:ring-rose-200",
              )}
            >
              <option value="benefit">Benefit</option>
              <option value="cost">Cost</option>
            </select>
            {hasil.errors.tipe ? (
              <p id={idGalatTipe} className="text-sm text-rose-700">
                {hasil.errors.tipe}
              </p>
            ) : (
              <p id={idPetunjukTipe} className="text-xs leading-relaxed text-ink-soft">
                Benefit: semakin besar semakin baik. Cost: semakin kecil semakin
                baik.
              </p>
            )}
          </div>

          <Input
            ref={refBobot}
            label="Bobot"
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="mis. 0.25"
            hint="Angka lebih dari 0 dengan titik desimal."
            value={draft.bobot}
            error={galatBobot}
            onChange={(event) => {
              onDraftChange({ ...draft, bobot: event.target.value });
              setTersentuh((sebelumnya) => ({ ...sebelumnya, bobot: true }));
            }}
            onBlur={() =>
              setTersentuh((sebelumnya) => ({ ...sebelumnya, bobot: true }))
            }
          />
        </div>

        <div className="mt-4 flex flex-col-reverse gap-2 border-t border-plum-200 pt-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onBatal}>
            Batal
          </Button>
          <Button type="submit">
            {mode === "tambah" ? "Tambahkan Kriteria" : "Terapkan Perubahan"}
          </Button>
        </div>
      </form>
    </section>
  );
}
