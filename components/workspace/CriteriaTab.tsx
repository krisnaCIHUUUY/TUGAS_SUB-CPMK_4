"use client";

import { useState } from "react";
import { bacaBobot, type KriteriaInput } from "@/lib/domain/kriteria";
import type { Kriteria } from "@/lib/domain/proyek";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { KonfirmasiDialog } from "@/components/ui/KonfirmasiDialog";
import { CriteriaForm, type DraftKriteria } from "./CriteriaForm";
import { formatEmpatDesimal, WeightSummary } from "./WeightSummary";
import { useWorkspace } from "./WorkspaceProvider";

const DRAFT_KOSONG: DraftKriteria = {
  nama: "",
  tipe: "benefit",
  bobot: "",
};

type ModeForm = { jenis: "tambah" } | { jenis: "ubah"; id: string };

export function CriteriaTab() {
  const { state, tambahKriteria, ubahKriteria, hapusKriteria } = useWorkspace();
  const [modeForm, setModeForm] = useState<ModeForm | null>(null);
  const [draft, setDraft] = useState<DraftKriteria>(DRAFT_KOSONG);
  const [idAkanDihapus, setIdAkanDihapus] = useState<string | null>(null);

  if (!state) return null;
  const { kriteria, alternatif } = state.salinan;

  function bukaTambah() {
    setDraft(DRAFT_KOSONG);
    setModeForm({ jenis: "tambah" });
  }

  function bukaUbah(item: Kriteria) {
    setDraft({ nama: item.nama, tipe: item.tipe, bobot: String(item.bobot) });
    setModeForm({ jenis: "ubah", id: item.id });
  }

  function tutupForm() {
    setModeForm(null);
    setDraft(DRAFT_KOSONG);
  }

  function simpanForm(input: KriteriaInput) {
    if (!modeForm) return;
    if (modeForm.jenis === "tambah") tambahKriteria(input);
    else ubahKriteria(modeForm.id, input);
    tutupForm();
  }

  const kriteriaDihapus = idAkanDihapus
    ? (kriteria.find((item) => item.id === idAkanDihapus) ?? null)
    : null;
  const jumlahTerdampak = kriteriaDihapus
    ? alternatif.filter((supplier) =>
        Object.prototype.hasOwnProperty.call(supplier.nilai, kriteriaDihapus.id),
      ).length
    : 0;
  const deskripsiHapus = kriteriaDihapus
    ? `Kriteria "${kriteriaDihapus.nama}" akan dihapus dari daftar. ${
        jumlahTerdampak > 0
          ? `Nilai kriteria ini pada ${jumlahTerdampak} supplier akan ikut dihapus.`
          : "Belum ada supplier yang memiliki nilai untuk kriteria ini (0 supplier terdampak)."
      } Perubahan baru tersimpan permanen setelah Anda menekan Simpan Perubahan.`
    : "";

  let kriteriaPratinjau: Array<{ id: string; nama: string; bobot: number }> =
    kriteria;
  if (modeForm) {
    const namaPratinjau = draft.nama.trim() || "(tanpa nama)";
    const bobotPratinjau = bacaBobot(draft.bobot);
    if (modeForm.jenis === "tambah") {
      if (draft.bobot.trim().length > 0) {
        kriteriaPratinjau = [
          ...kriteria,
          { id: "__draft__", nama: namaPratinjau, bobot: bobotPratinjau },
        ];
      }
    } else {
      kriteriaPratinjau = kriteria.map((item) =>
        item.id === modeForm.id
          ? { ...item, nama: namaPratinjau, bobot: bobotPratinjau }
          : item,
      );
    }
  }

  if (kriteria.length === 0 && modeForm === null) {
    return (
      <div className="max-w-xl">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Belum ada kriteria
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Tambahkan kriteria pertama untuk menentukan aspek penilaian supplier,
          lalu atur tipe dan bobotnya.
        </p>
        <Button className="mt-6" onClick={bukaTambah}>
          Tambah Kriteria Pertama
        </Button>
      </div>
    );
  }

  return (
    <>
      <div>
        {modeForm ? (
          <CriteriaForm
            key={modeForm.jenis === "tambah" ? "tambah" : modeForm.id}
            mode={modeForm.jenis}
            draft={draft}
            onDraftChange={setDraft}
            kriteria={kriteria}
            idDikecualikan={modeForm.jenis === "ubah" ? modeForm.id : undefined}
            onSimpan={simpanForm}
            onBatal={tutupForm}
          />
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
          <div className="order-2 min-w-0 lg:order-1">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-ink">Daftar Kriteria</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                  {kriteria.length} kriteria. Urutan daftar menjadi urutan kolom
                  perhitungan.
                </p>
              </div>
              {!modeForm ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={bukaTambah}
                  className="shrink-0"
                >
                  Tambah Kriteria
                </Button>
              ) : null}
            </div>

            {kriteria.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Belum ada kriteria yang ditambahkan. Isi formulir di atas lalu
                pilih Tambahkan Kriteria.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-rule border-y border-rule">
                {kriteria.map((item, indeks) => (
                  <li key={item.id} className="py-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 w-6 shrink-0 text-xs font-semibold tabular-nums text-ink-soft"
                        >
                          {String(indeks + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="break-words text-sm font-semibold text-ink">
                              {item.nama}
                            </p>
                            <Badge variant={item.tipe}>
                              {item.tipe === "benefit" ? "Benefit" : "Cost"}
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs text-ink-soft">
                            Bobot bⱼ:{" "}
                            <span className="font-semibold tabular-nums text-ink">
                              {formatEmpatDesimal(item.bobot)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 pl-9 sm:pl-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Ubah kriteria ${item.nama}`}
                          onClick={() => bukaUbah(item)}
                          disabled={modeForm !== null}
                        >
                          Ubah
                        </Button>
                        <Button
                          variant="danger-ghost"
                          size="sm"
                          aria-label={`Hapus kriteria ${item.nama}`}
                          onClick={() => setIdAkanDihapus(item.id)}
                          disabled={modeForm !== null}
                        >
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="order-1 min-w-0 lg:order-2">
            <WeightSummary kriteria={kriteriaPratinjau} />
          </div>
        </div>
      </div>

      <KonfirmasiDialog
        open={kriteriaDihapus !== null}
        onClose={() => setIdAkanDihapus(null)}
        onConfirm={() => {
          if (idAkanDihapus) hapusKriteria(idAkanDihapus);
          setIdAkanDihapus(null);
        }}
        title="Hapus Kriteria?"
        description={deskripsiHapus}
        confirmLabel="Hapus Kriteria"
        variant="danger"
      />
    </>
  );
}
