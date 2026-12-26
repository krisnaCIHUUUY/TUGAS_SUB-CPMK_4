"use client";

import { useId } from "react";
import {
  hitungKelengkapanSupplier,
} from "@/lib/domain/kelengkapan";
import { hitungNilaiTidakValid } from "@/lib/domain/working-copy";
import { Button } from "@/components/ui/Button";
import { SupplierList } from "./SupplierList";
import { ValueMatrix } from "./ValueMatrix";
import { useWorkspace } from "./WorkspaceProvider";
import { XlsxActions } from "./XlsxActions";

interface AlternatifTabProps {
  onPindahTab: (tab: "kriteria" | "alternatif") => void;
}

export function AlternatifTab({ onPindahTab }: AlternatifTabProps) {
  const { state } = useWorkspace();
  const idJudulMatriks = useId();

  if (!state) return null;
  const { kriteria, alternatif } = state.salinan;

  const panelXlsx = (
    <section
      aria-label="Data XLSX"
      className="flex flex-col gap-4 rounded-lg border border-rule bg-plum-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-ink">Impor Data XLSX</h2>
        <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-soft">
          Unduh template berisi contoh format, atau impor file .xlsx untuk
          mengganti daftar kriteria dan menambah atau memperbarui supplier.
        </p>
      </div>
      <XlsxActions />
    </section>
  );

  if (kriteria.length === 0) {
    return (
      <div className="space-y-8">
        {panelXlsx}
        <div className="max-w-xl">
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            Belum ada kriteria
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Matriks nilai membutuhkan minimal satu kriteria sebagai kolom
            penilaian. Tambahkan kriteria beserta tipe dan bobotnya lebih dulu.
          </p>
          <Button className="mt-6" onClick={() => onPindahTab("kriteria")}>
            Buka Tab Kriteria &amp; Bobot
          </Button>
        </div>
      </div>
    );
  }

  const jumlahSelKosong = alternatif.reduce(
    (jumlah, supplier) =>
      jumlah + hitungKelengkapanSupplier(supplier, kriteria).jumlahBelumDiisi,
    0,
  );
  const jumlahSupplierTidakLengkap = alternatif.filter(
    (supplier) => !hitungKelengkapanSupplier(supplier, kriteria).lengkap,
  ).length;
  const jumlahTidakValid = hitungNilaiTidakValid(state);
  const adaPeringatan = jumlahTidakValid > 0 || jumlahSelKosong > 0;

  return (
    <div className="space-y-8">
      {panelXlsx}
      <SupplierList />

      {alternatif.length > 0 ? (
        <section aria-labelledby={idJudulMatriks}>
          <h2
            id={idJudulMatriks}
            className="text-lg font-semibold tracking-tight text-ink"
          >
            Matriks Nilai Supplier
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-soft">
            Baris berisi supplier dan kolom berisi kriteria sesuai urutan tab
            Kriteria &amp; Bobot. Nilai harus angka 0 atau lebih. Sel kosong
            ditandai belum diisi dan tidak pernah dianggap nol.
          </p>

          {adaPeringatan ? (
            <div
              role="status"
              className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950"
            >
              {jumlahTidakValid > 0 ? (
                <p className="font-semibold">
                  {jumlahTidakValid} sel berisi nilai tidak valid. Perbaiki
                  sebelum menyimpan perubahan.
                </p>
              ) : null}
              {jumlahSelKosong > 0 ? (
                <p className={jumlahTidakValid > 0 ? "mt-1" : undefined}>
                  {jumlahSelKosong} sel belum diisi pada{" "}
                  {jumlahSupplierTidakLengkap} supplier. Perhitungan menunggu
                  seluruh nilai lengkap.
                </p>
              ) : null}
            </div>
          ) : (
            <p
              role="status"
              className="mt-4 rounded-lg border border-sage-100 bg-sage-50 px-4 py-3 text-sm font-medium text-sage-800"
            >
              Semua nilai supplier sudah lengkap.
            </p>
          )}

          <div className="mt-4">
            <ValueMatrix />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            Navigasi keyboard: Tab dan Shift+Tab berpindah sel, tombol panah
            berpindah ke sel sebelah atau baris lain, Enter turun ke baris
            berikutnya. Tabel dapat digulir horizontal pada layar sempit.
          </p>
        </section>
      ) : null}
    </div>
  );
}
