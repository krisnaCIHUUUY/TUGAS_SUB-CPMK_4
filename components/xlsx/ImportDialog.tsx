"use client";

import { useId, useState, type ChangeEvent } from "react";
import { Loader2 } from "lucide-react";
import { labelKelengkapan } from "@/lib/domain/kelengkapan";
import { formatEmpatDesimal } from "@/lib/format/angka";
import { bacaFileXlsx, apakahNamaFileXlsx } from "@/lib/xlsx/read";
import { buatRencanaImpor } from "@/lib/xlsx/plan";
import { validasiGridXlsx } from "@/lib/xlsx/validate";
import {
  formatKesalahanXlsx,
  type KesalahanXlsx,
  type RencanaImporXlsx,
} from "@/lib/xlsx/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

type Tahap =
  | { jenis: "pilih" }
  | { jenis: "memproses"; namaFile: string }
  | { jenis: "galat"; namaFile: string; pesan: string }
  | { jenis: "tidakValid"; namaFile: string; kesalahan: KesalahanXlsx[] }
  | { jenis: "pratinjau"; namaFile: string; rencana: RencanaImporXlsx }
  | { jenis: "menerapkan"; namaFile: string; rencana: RencanaImporXlsx }
  | {
      jenis: "gagalSimpan";
      namaFile: string;
      rencana: RencanaImporXlsx;
      pesan: string;
    };

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ImportDialog({ open, onClose }: ImportDialogProps) {
  const { state, terapkanImpor } = useWorkspace();
  const [tahap, setTahap] = useState<Tahap>({ jenis: "pilih" });
  const idInput = useId();
  const idPetunjuk = useId();

  const sibuk = tahap.jenis === "memproses" || tahap.jenis === "menerapkan";
  const dirty = state?.dirty ?? false;

  function mintaTutup() {
    if (sibuk) return;
    setTahap({ jenis: "pilih" });
    onClose();
  }

  function pilihUlang() {
    if (sibuk) return;
    setTahap({ jenis: "pilih" });
  }

  async function prosesFile(file: File) {
    setTahap({ jenis: "memproses", namaFile: file.name });
    await new Promise((resolve) => setTimeout(resolve, 0));

    if (!apakahNamaFileXlsx(file.name)) {
      setTahap({
        jenis: "galat",
        namaFile: file.name,
        pesan: "File harus berformat .xlsx. Pilih file dengan ekstensi .xlsx.",
      });
      return;
    }

    let buffer: ArrayBuffer;
    try {
      buffer = await file.arrayBuffer();
    } catch {
      setTahap({
        jenis: "galat",
        namaFile: file.name,
        pesan: "File tidak dapat dibaca. Coba pilih ulang file.",
      });
      return;
    }

    const hasilBaca = bacaFileXlsx(file.name, new Uint8Array(buffer));
    if (!hasilBaca.ok) {
      setTahap({ jenis: "galat", namaFile: file.name, pesan: hasilBaca.pesan });
      return;
    }

    const validasi = validasiGridXlsx(hasilBaca.grid);
    if (!validasi.valid) {
      setTahap({
        jenis: "tidakValid",
        namaFile: file.name,
        kesalahan: validasi.kesalahan,
      });
      return;
    }

    if (!state) {
      setTahap({
        jenis: "galat",
        namaFile: file.name,
        pesan: "Proyek belum siap. Tutup dialog lalu coba lagi.",
      });
      return;
    }

    const rencana = buatRencanaImpor(state.tersimpan, validasi.data);
    setTahap({ jenis: "pratinjau", namaFile: file.name, rencana });
  }

  async function tanganiPilihFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    await prosesFile(file);
  }

  async function terapkan(rencana: RencanaImporXlsx, namaFile: string) {
    setTahap({ jenis: "menerapkan", namaFile, rencana });
    try {
      await terapkanImpor(rencana.data);
      setTahap({ jenis: "pilih" });
      onClose();
    } catch (e) {
      const pesan =
        e instanceof Error && e.message
          ? e.message
          : "Terjadi kesalahan saat menyimpan hasil impor.";
      setTahap({ jenis: "gagalSimpan", namaFile, rencana, pesan });
    }
  }

  function renderIsi() {
    if (tahap.jenis === "pilih") {
      return (
        <div className="space-y-4">
          <div>
            <label
              htmlFor={idInput}
              className="block text-sm font-medium text-ink"
            >
              Pilih file XLSX
            </label>
            <input
              id={idInput}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(event) => void tanganiPilihFile(event)}
              aria-describedby={idPetunjuk}
              className="mt-1.5 block min-h-11 w-full cursor-pointer rounded-lg border border-rule-strong bg-white text-sm text-ink-soft file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-rule-strong file:bg-plum-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-plum-800 hover:file:bg-plum-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2"
            />
            <p
              id={idPetunjuk}
              className="mt-2 text-xs leading-relaxed text-ink-soft"
            >
              Hanya file .xlsx. Data dibaca dari sheet pertama: baris 1 nama
              kriteria mulai kolom B, baris 2 tipe (benefit atau cost), baris 3
              bobot lebih dari 0, baris 4 ke bawah nama supplier di kolom A dan
              nilai 0 atau lebih. Sel nilai kosong ditandai belum diisi.
            </p>
          </div>
          {dirty ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
              Ada suntingan belum tersimpan di ruang kerja. Anda akan melihat
              peringatan sebelum impor diterapkan.
            </p>
          ) : null}
        </div>
      );
    }

    if (tahap.jenis === "memproses") {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-lg border border-rule bg-plum-50/60 px-4 py-4 text-sm text-ink"
        >
          <Loader2
            className="h-5 w-5 shrink-0 animate-spin text-plum-700"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-medium">Memproses file…</p>
            <p className="mt-0.5 break-all text-xs text-ink-soft">
              {tahap.namaFile}
            </p>
          </div>
        </div>
      );
    }

    if (tahap.jenis === "galat") {
      return (
        <div className="space-y-4">
          <p className="break-all text-xs text-ink-soft">
            File: {tahap.namaFile}
          </p>
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950"
          >
            <p className="font-semibold">File tidak dapat diimpor</p>
            <p className="mt-1 break-words leading-relaxed">{tahap.pesan}</p>
            <p className="mt-2 text-xs leading-relaxed text-rose-900">
              Data proyek tidak berubah. Perbaiki file lalu pilih ulang.
            </p>
          </div>
        </div>
      );
    }

    if (tahap.jenis === "tidakValid") {
      return (
        <div className="space-y-4">
          <p className="break-all text-xs text-ink-soft">
            File: {tahap.namaFile}
          </p>
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950"
          >
            <p className="font-semibold">Impor tidak dapat diterapkan</p>
            <p className="mt-1 text-xs leading-relaxed text-rose-900">
              Ditemukan {tahap.kesalahan.length} kesalahan. Perbaiki file lalu
              pilih ulang. Data proyek tidak berubah.
            </p>
            <ul className="mt-3 max-h-60 list-disc space-y-1 overflow-y-auto pl-5 text-sm leading-relaxed">
              {tahap.kesalahan.map((kesalahan, indeks) => (
                <li
                  key={`${kesalahan.sel ?? "file"}-${indeks}`}
                  className="break-words"
                >
                  {formatKesalahanXlsx(kesalahan)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    if (tahap.jenis === "menerapkan") {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-lg border border-rule bg-plum-50/60 px-4 py-4 text-sm text-ink"
        >
          <Loader2
            className="h-5 w-5 shrink-0 animate-spin text-plum-700"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-medium">Menyimpan hasil impor…</p>
            <p className="mt-0.5 break-all text-xs text-ink-soft">
              {tahap.namaFile}
            </p>
          </div>
        </div>
      );
    }

    const { rencana, namaFile } = tahap;

    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 break-all text-xs text-ink-soft">
            File: {namaFile}
          </p>
          {tahap.jenis === "pratinjau" ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={pilihUlang}
              className="self-start sm:self-auto"
            >
              Ganti File
            </Button>
          ) : null}
        </div>

        {tahap.jenis === "gagalSimpan" ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950"
          >
            <p className="font-semibold">Gagal menyimpan hasil impor</p>
            <p className="mt-1 break-words leading-relaxed">{tahap.pesan}</p>
            <p className="mt-2 text-xs leading-relaxed text-rose-900">
              Suntingan di ruang kerja dan data tersimpan tidak diubah. Coba
              simpan lagi atau tutup dialog.
            </p>
          </div>
        ) : null}

        {dirty ? (
          <div
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950"
          >
            <p className="font-semibold">
              Perubahan belum tersimpan akan dibuang
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Salinan kerja memiliki suntingan yang belum disimpan. Menerapkan
              impor akan membuang suntingan tersebut dan memakai data proyek
              tersimpan ditambah isi file.
            </p>
          </div>
        ) : null}

        {!rencana.berubah ? (
          <p
            role="status"
            className="rounded-lg border border-rule bg-slate-50 px-4 py-3 text-xs leading-relaxed text-ink-soft"
          >
            Isi file sama dengan data proyek tersimpan. Tidak ada perubahan
            data proyek.
          </p>
        ) : null}

        <section aria-labelledby={`${idInput}-kriteria`}>
          <h3
            id={`${idInput}-kriteria`}
            className="text-sm font-semibold text-ink"
          >
            Kriteria
          </h3>
          <div className="mt-2 space-y-3 text-sm leading-relaxed">
            <div>
              <p className="text-xs font-semibold text-sage-800">
                Ditambah ({rencana.kriteriaDitambah.length})
              </p>
              {rencana.kriteriaDitambah.length > 0 ? (
                <ul className="mt-1 space-y-1.5">
                  {rencana.kriteriaDitambah.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center gap-2 break-words"
                    >
                      <span className="font-medium text-ink">
                        {item.nama}
                      </span>
                      <Badge variant={item.tipe}>{item.tipe}</Badge>
                      <span className="text-xs text-ink-soft">
                        bobot {formatEmpatDesimal(item.bobot)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  Tidak ada kriteria baru.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-plum-800">
                Diperbarui ({rencana.kriteriaDiperbarui.length})
              </p>
              {rencana.kriteriaDiperbarui.length > 0 ? (
                <ul className="mt-1 space-y-1.5">
                  {rencana.kriteriaDiperbarui.map((item) => {
                    const bagian: string[] = [];
                    if (item.sebelum.nama !== item.sesudah.nama) {
                      bagian.push(
                        `nama "${item.sebelum.nama}" menjadi "${item.sesudah.nama}"`,
                      );
                    }
                    if (item.sebelum.tipe !== item.sesudah.tipe) {
                      bagian.push(
                        `tipe ${item.sebelum.tipe} menjadi ${item.sesudah.tipe}`,
                      );
                    }
                    if (item.sebelum.bobot !== item.sesudah.bobot) {
                      bagian.push(
                        `bobot ${formatEmpatDesimal(item.sesudah.bobot)} (sebelumnya ${formatEmpatDesimal(item.sebelum.bobot)})`,
                      );
                    }
                    return (
                      <li key={item.id} className="break-words">
                        <span className="font-medium text-ink">
                          {item.sesudah.nama}
                        </span>
                        <span className="text-ink-soft">
                          : {bagian.join("; ")}; ID dan nilai supplier tetap
                          terhubung.
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  Tidak ada kriteria yang berubah.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-rose-800">
                Dihapus ({rencana.kriteriaDihapus.length})
              </p>
              {rencana.kriteriaDihapus.length > 0 ? (
                <ul className="mt-1 space-y-1.5">
                  {rencana.kriteriaDihapus.map((item) => (
                    <li key={item.id} className="break-words">
                      <span className="font-medium text-ink">
                        {item.nama}
                      </span>
                      <span className="text-ink-soft">
                        :{" "}
                        {item.jumlahNilaiTerhapus > 0
                          ? `${item.jumlahNilaiTerhapus} nilai supplier ikut terhapus (${item.namaSupplierTerdampak.join(", ")}).`
                          : "belum ada nilai supplier yang ikut terhapus."}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  Tidak ada kriteria yang dihapus.
                </p>
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby={`${idInput}-supplier`}
          className="border-t border-rule pt-4"
        >
          <h3
            id={`${idInput}-supplier`}
            className="text-sm font-semibold text-ink"
          >
            Supplier
          </h3>
          <div className="mt-2 space-y-3 text-sm leading-relaxed">
            <div>
              <p className="text-xs font-semibold text-sage-800">
                Ditambah ({rencana.supplierDitambah.length})
              </p>
              {rencana.supplierDitambah.length > 0 ? (
                <ul className="mt-1 space-y-1">
                  {rencana.supplierDitambah.map((item) => (
                    <li key={item.id} className="break-words text-ink">
                      {item.nama}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  Tidak ada supplier baru.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-plum-800">
                Diperbarui ({rencana.supplierDiperbarui.length})
              </p>
              {rencana.supplierDiperbarui.length > 0 ? (
                <ul className="mt-1 space-y-1.5">
                  {rencana.supplierDiperbarui.map((item) => (
                    <li key={item.id} className="break-words">
                      <span className="font-medium text-ink">
                        {item.nama}
                      </span>
                      <span className="text-ink-soft">
                        {item.namaFile !== item.nama
                          ? ` (di file: ${item.namaFile})`
                          : ""}{" "}
                        : ID dan nama proyek dipertahankan, nilai diganti (
                        {item.jumlahNilaiBaru} nilai terisi dari file).
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  Tidak ada supplier yang diperbarui.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-ink-soft">
                Dibiarkan ({rencana.supplierDibiarkan.length})
              </p>
              {rencana.supplierDibiarkan.length > 0 ? (
                <>
                  <p className="mt-1 text-xs text-ink-soft">
                    Supplier proyek berikut tidak ada di file dan tetap
                    disimpan.
                  </p>
                  <ul className="mt-1 space-y-1">
                    {rencana.supplierDibiarkan.map((item) => (
                      <li key={item.id} className="break-words text-ink">
                        {item.nama}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  Semua supplier proyek disebut di file.
                </p>
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby={`${idInput}-lengkap`}
          className="border-t border-rule pt-4"
        >
          <h3
            id={`${idInput}-lengkap`}
            className="text-sm font-semibold text-ink"
          >
            Status kelengkapan setelah impor
          </h3>
          {rencana.supplierBelumLengkap.length > 0 ? (
            <ul className="mt-2 space-y-1.5 text-sm">
              {rencana.supplierBelumLengkap.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-2 break-words"
                >
                  <span className="font-medium text-ink">{item.nama}</span>
                  <Badge variant="peringatan">
                    {labelKelengkapan(item.status)}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-sage-800">
              Semua supplier akan berstatus lengkap.
            </p>
          )}
        </section>

        <p className="border-t border-rule pt-3 text-xs leading-relaxed text-ink-soft">
          Setelah diterapkan, data langsung disimpan ke penyimpanan aktif dan
          suntingan belum tersimpan di ruang kerja dibuang.
        </p>
      </div>
    );
  }

  function renderFooter() {
    if (tahap.jenis === "pilih") {
      return (
        <Button variant="secondary" onClick={mintaTutup}>
          Batal
        </Button>
      );
    }
    if (tahap.jenis === "memproses") {
      return <Button disabled>Memproses…</Button>;
    }
    if (tahap.jenis === "menerapkan") {
      return <Button disabled>Menyimpan…</Button>;
    }
    if (tahap.jenis === "galat" || tahap.jenis === "tidakValid") {
      return (
        <>
          <Button variant="secondary" onClick={mintaTutup}>
            Tutup
          </Button>
          <Button onClick={pilihUlang}>Pilih File Lain</Button>
        </>
      );
    }
    if (tahap.jenis === "gagalSimpan") {
      return (
        <>
          <Button variant="secondary" onClick={mintaTutup}>
            Tutup
          </Button>
          <Button onClick={() => void terapkan(tahap.rencana, tahap.namaFile)}>
            Coba Simpan Lagi
          </Button>
        </>
      );
    }
    return (
      <>
        <Button variant="secondary" onClick={mintaTutup}>
          Batal
        </Button>
        <Button onClick={() => void terapkan(tahap.rencana, tahap.namaFile)}>
          {dirty ? "Buang Perubahan dan Terapkan" : "Terapkan dan Simpan"}
        </Button>
      </>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={mintaTutup}
      title="Impor XLSX"
      description="Unggah file .xlsx sesuai template. Kriteria dari file menggantikan kriteria proyek dan supplier dengan nama sama diperbarui."
      className="max-w-2xl"
      footer={renderFooter()}
    >
      {renderIsi()}
    </Dialog>
  );
}
