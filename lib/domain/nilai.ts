import type { Proyek } from "./proyek";

export const PESAN_NILAI_TIDAK_VALID = "Nilai harus berupa angka 0 atau lebih.";

export type HasilBacaNilai =
  | { status: "kosong" }
  | { status: "valid"; nilai: number }
  | { status: "tidakValid"; pesan: string };

export function apakahNilaiValid(nilai: unknown): nilai is number {
  return typeof nilai === "number" && Number.isFinite(nilai) && nilai >= 0;
}

const POLA_ANGKA_DESIMAL =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export function bacaNilai(teks: string): HasilBacaNilai {
  const bersih = teks.trim();
  if (bersih.length === 0) {
    return { status: "kosong" };
  }
  if (!POLA_ANGKA_DESIMAL.test(bersih)) {
    return { status: "tidakValid", pesan: PESAN_NILAI_TIDAK_VALID };
  }
  const angka = Number(bersih);
  if (!Number.isFinite(angka) || angka < 0) {
    return { status: "tidakValid", pesan: PESAN_NILAI_TIDAK_VALID };
  }
  return { status: "valid", nilai: angka === 0 ? 0 : angka };
}

export function kunciSelNilai(supplierId: string, kriteriaId: string): string {
  return `${supplierId}\u0000${kriteriaId}`;
}

export function aturNilaiSupplier(
  proyek: Proyek,
  supplierId: string,
  kriteriaId: string,
  nilai: number | undefined,
): Proyek {
  const indeksSupplier = proyek.alternatif.findIndex(
    (supplier) => supplier.id === supplierId,
  );
  if (indeksSupplier === -1) {
    throw new Error("Supplier tidak ditemukan.");
  }
  if (!proyek.kriteria.some((kriteria) => kriteria.id === kriteriaId)) {
    throw new Error("Kriteria tidak ditemukan.");
  }
  if (nilai !== undefined && !apakahNilaiValid(nilai)) {
    throw new Error(PESAN_NILAI_TIDAK_VALID);
  }

  const supplier = proyek.alternatif[indeksSupplier];
  const sudahAda = Object.prototype.hasOwnProperty.call(
    supplier.nilai,
    kriteriaId,
  );

  if (nilai === undefined) {
    if (!sudahAda) return proyek;
    const nilaiBaru = Object.fromEntries(
      Object.entries(supplier.nilai).filter(([kunci]) => kunci !== kriteriaId),
    );
    return {
      ...proyek,
      alternatif: proyek.alternatif.map((item, i) =>
        i === indeksSupplier ? { ...item, nilai: nilaiBaru } : item,
      ),
    };
  }

  if (sudahAda && supplier.nilai[kriteriaId] === nilai) {
    return proyek;
  }
  return {
    ...proyek,
    alternatif: proyek.alternatif.map((item, i) =>
      i === indeksSupplier
        ? { ...item, nilai: { ...item.nilai, [kriteriaId]: nilai } }
        : item,
    ),
  };
}

export type ArahNavigasiSel = "kanan" | "kiri" | "bawah" | "atas";

export interface PosisiSel {
  baris: number;
  kolom: number;
}

export function pindahSel(
  posisi: PosisiSel,
  arah: ArahNavigasiSel,
  jumlahBaris: number,
  jumlahKolom: number,
): PosisiSel {
  if (jumlahBaris <= 0 || jumlahKolom <= 0) return posisi;
  let baris = posisi.baris;
  let kolom = posisi.kolom;
  if (arah === "kanan") kolom = Math.min(jumlahKolom - 1, kolom + 1);
  if (arah === "kiri") kolom = Math.max(0, kolom - 1);
  if (arah === "bawah") baris = Math.min(jumlahBaris - 1, baris + 1);
  if (arah === "atas") baris = Math.max(0, baris - 1);
  return { baris, kolom };
}
