"use client";

import { useState } from "react";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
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
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
          <BookOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-950">
          Belum ada kriteria
        </h3>
        <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-600">
          Tambahkan kriteria pertama untuk menentukan aspek penilaian supplier,
          lalu atur tipe dan bobotnya.
        </p>
        <Button className="mt-5" onClick={bukaTambah}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Kriteria Pertama
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-5">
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

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <div className="order-2 min-w-0 lg:order-1">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-950">
                  Daftar Kriteria
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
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
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah Kriteria
                </Button>
              ) : null}
            </div>

            {kriteria.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-sm leading-relaxed text-slate-600">
                Belum ada kriteria yang ditambahkan. Isi formulir di atas lalu
                pilih Tambahkan Kriteria.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {kriteria.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm shadow-slate-200/40 sm:p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="break-words text-sm font-semibold text-slate-950">
                            {item.nama}
                          </p>
                          <Badge variant={item.tipe}>
                            {item.tipe === "benefit" ? "Benefit" : "Cost"}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          Bobot bⱼ:{" "}
                          <span className="font-medium tabular-nums text-slate-800">
                            {formatEmpatDesimal(item.bobot)}
                          </span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Ubah kriteria ${item.nama}`}
                          onClick={() => bukaUbah(item)}
                          disabled={modeForm !== null}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                          Ubah
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Hapus kriteria ${item.nama}`}
                          onClick={() => setIdAkanDihapus(item.id)}
                          disabled={modeForm !== null}
                          className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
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
