"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import type { Supplier } from "@/lib/domain/proyek";
import { validasiSupplier, type SupplierInput } from "@/lib/domain/supplier";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { KonfirmasiDialog } from "@/components/ui/KonfirmasiDialog";
import { CompletenessBadge } from "./CompletenessBadge";
import { useWorkspace } from "./WorkspaceProvider";

type ModeForm = { jenis: "tambah" } | { jenis: "ubah"; id: string };

export function SupplierList() {
  const {
    state,
    tambahSupplier,
    ubahSupplier,
    hapusSupplier,
  } = useWorkspace();
  const [modeForm, setModeForm] = useState<ModeForm | null>(null);
  const [draftNama, setDraftNama] = useState("");
  const [tersentuh, setTersentuh] = useState(false);
  const [idAkanDihapus, setIdAkanDihapus] = useState<string | null>(null);
  const refNama = useRef<HTMLInputElement>(null);
  const idForm = useId();

  if (!state) return null;
  const { kriteria, alternatif } = state.salinan;

  const idDikecualikan = modeForm?.jenis === "ubah" ? modeForm.id : undefined;
  const hasilValidasi = validasiSupplier(
    { nama: draftNama },
    alternatif,
    idDikecualikan,
  );
  const galatNama =
    tersentuh || hasilValidasi.valid ? hasilValidasi.errors.nama : undefined;

  function bukaTambah() {
    setDraftNama("");
    setTersentuh(false);
    setModeForm({ jenis: "tambah" });
  }

  function bukaUbah(supplier: Supplier) {
    setDraftNama(supplier.nama);
    setTersentuh(false);
    setModeForm({ jenis: "ubah", id: supplier.id });
  }

  function tutupForm() {
    setModeForm(null);
    setDraftNama("");
    setTersentuh(false);
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTersentuh(true);
    if (!hasilValidasi.valid || !modeForm) {
      refNama.current?.focus();
      return;
    }
    const input: SupplierInput = { nama: draftNama };
    if (modeForm.jenis === "tambah") tambahSupplier(input);
    else ubahSupplier(modeForm.id, input);
    tutupForm();
  }

  const supplierDihapus = idAkanDihapus
    ? (alternatif.find((item) => item.id === idAkanDihapus) ?? null)
    : null;
  const jumlahNilaiTerisi = supplierDihapus
    ? Object.keys(supplierDihapus.nilai).length
    : 0;
  const deskripsiHapus = supplierDihapus
    ? `Supplier "${supplierDihapus.nama}" akan dihapus dari daftar. ${
        jumlahNilaiTerisi > 0
          ? `${jumlahNilaiTerisi} nilai yang sudah diisi ikut terhapus.`
          : "Belum ada nilai yang diisi untuk supplier ini."
      } Perubahan baru tersimpan permanen setelah Anda menekan Simpan Perubahan.`
    : "";

  return (
    <>
      {modeForm ? (
        <section
          aria-labelledby={idForm}
          className="mb-6 rounded-lg border border-plum-200 bg-plum-50/60 p-4 sm:p-5"
        >
          <h3 id={idForm} className="text-sm font-semibold text-ink">
            {modeForm.jenis === "tambah" ? "Tambah Supplier" : "Ubah Nama Supplier"}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            {modeForm.jenis === "tambah"
              ? "ID supplier dibuat otomatis dan nilainya diisi lewat matriks di bawah."
              : "ID supplier dan seluruh nilainya tetap sama saat nama diubah."}
          </p>
          <form onSubmit={kirim} noValidate className="mt-4">
            <Input
              ref={refNama}
              label="Nama Supplier"
              required
              autoFocus
              autoComplete="off"
              placeholder="mis. PT Kosmetika Jaya"
              value={draftNama}
              error={galatNama}
              onChange={(event) => {
                setDraftNama(event.target.value);
                setTersentuh(true);
              }}
              onBlur={() => setTersentuh(true)}
            />
            <div className="mt-4 flex flex-col-reverse gap-2 border-t border-plum-200 pt-4 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={tutupForm}>
                Batal
              </Button>
              <Button type="submit">
                {modeForm.jenis === "tambah"
                  ? "Tambahkan Supplier"
                  : "Terapkan Perubahan"}
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {alternatif.length === 0 && !modeForm ? (
        <div className="rounded-lg border border-dashed border-rule-strong bg-plum-50/40 p-5 sm:p-6">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Belum ada supplier
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-soft">
            Tambahkan supplier pertama untuk mulai mengisi nilai tiap kriteria
            pada matriks. Sel kosong nanti ditandai belum diisi dan tidak
            dianggap nol.
          </p>
          <Button className="mt-4" onClick={bukaTambah}>
            Tambah Supplier Pertama
          </Button>
        </div>
      ) : (
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Daftar Supplier</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                {alternatif.length} supplier. Urutan daftar menjadi urutan baris
                matriks dan perhitungan.
              </p>
            </div>
            {!modeForm ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={bukaTambah}
                className="shrink-0"
              >
                Tambah Supplier
              </Button>
            ) : null}
          </div>

          {alternatif.length === 0 ? (
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Belum ada supplier yang ditambahkan. Isi formulir di atas lalu
              pilih Tambahkan Supplier.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-rule border-y border-rule">
              {alternatif.map((supplier, indeks) => (
                <li key={supplier.id} className="py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-6 shrink-0 text-xs font-semibold tabular-nums text-ink-soft"
                      >
                        {String(indeks + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-ink">
                          {supplier.nama}
                        </p>
                        <div className="mt-1">
                          <CompletenessBadge
                            supplier={supplier}
                            kriteria={kriteria}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 pl-9 sm:pl-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Ubah supplier ${supplier.nama}`}
                        onClick={() => bukaUbah(supplier)}
                        disabled={modeForm !== null}
                      >
                        Ubah
                      </Button>
                      <Button
                        variant="danger-ghost"
                        size="sm"
                        aria-label={`Hapus supplier ${supplier.nama}`}
                        onClick={() => setIdAkanDihapus(supplier.id)}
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
      )}

      <KonfirmasiDialog
        open={supplierDihapus !== null}
        onClose={() => setIdAkanDihapus(null)}
        onConfirm={() => {
          if (idAkanDihapus) hapusSupplier(idAkanDihapus);
          setIdAkanDihapus(null);
        }}
        title="Hapus Supplier?"
        description={deskripsiHapus}
        confirmLabel="Hapus Supplier"
        variant="danger"
      />
    </>
  );
}
