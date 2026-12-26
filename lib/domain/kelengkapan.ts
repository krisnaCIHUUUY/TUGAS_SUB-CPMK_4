import { apakahNilaiValid } from "./nilai";
import type { Kriteria, Proyek, Supplier } from "./proyek";

export interface StatusKelengkapanSupplier {
  lengkap: boolean;
  jumlahBelumDiisi: number;
  totalKriteria: number;
}

export function hitungKelengkapanSupplier(
  supplier: Supplier,
  kriteria: readonly Kriteria[],
): StatusKelengkapanSupplier {
  const jumlahBelumDiisi = kriteria.reduce((jumlah, item) => {
    const terisi =
      Object.prototype.hasOwnProperty.call(supplier.nilai, item.id) &&
      apakahNilaiValid(supplier.nilai[item.id]);
    return jumlah + (terisi ? 0 : 1);
  }, 0);

  return {
    lengkap: jumlahBelumDiisi === 0,
    jumlahBelumDiisi,
    totalKriteria: kriteria.length,
  };
}

export function labelKelengkapan(
  status: StatusKelengkapanSupplier,
): string {
  return status.lengkap
    ? "Lengkap"
    : `Belum lengkap (${status.jumlahBelumDiisi} sel)`;
}

export type JenisKekuranganPrasyarat = "kriteria" | "supplier" | "nilai";

export interface KekuranganPrasyarat {
  jenis: JenisKekuranganPrasyarat;
  judul: string;
  detail: string;
  tujuanTab: "kriteria" | "alternatif";
}

export interface HasilPrasyaratPerhitungan {
  siap: boolean;
  jumlahKriteria: number;
  jumlahSupplier: number;
  jumlahSelKosong: number;
  jumlahSupplierTidakLengkap: number;
  kekurangan: KekuranganPrasyarat[];
}

export function periksaPrasyaratPerhitungan(
  proyek: Proyek,
): HasilPrasyaratPerhitungan {
  const kekurangan: KekuranganPrasyarat[] = [];

  if (proyek.kriteria.length === 0) {
    kekurangan.push({
      jenis: "kriteria",
      judul: "Belum ada kriteria",
      detail:
        "Tambahkan minimal satu kriteria beserta tipe dan bobotnya sebagai dasar penilaian.",
      tujuanTab: "kriteria",
    });
  }

  if (proyek.alternatif.length === 0) {
    kekurangan.push({
      jenis: "supplier",
      judul: "Belum ada supplier",
      detail: "Tambahkan minimal satu supplier yang akan dinilai.",
      tujuanTab: "alternatif",
    });
  }

  let jumlahSelKosong = 0;
  let jumlahSupplierTidakLengkap = 0;
  if (proyek.kriteria.length > 0 && proyek.alternatif.length > 0) {
    for (const supplier of proyek.alternatif) {
      const status = hitungKelengkapanSupplier(supplier, proyek.kriteria);
      jumlahSelKosong += status.jumlahBelumDiisi;
      if (!status.lengkap) jumlahSupplierTidakLengkap += 1;
    }
  }

  if (jumlahSelKosong > 0) {
    kekurangan.push({
      jenis: "nilai",
      judul: `${jumlahSelKosong} sel belum diisi`,
      detail: `Lengkapi nilai pada ${jumlahSupplierTidakLengkap} supplier agar seluruh sel kriteria terisi.`,
      tujuanTab: "alternatif",
    });
  }

  return {
    siap: kekurangan.length === 0,
    jumlahKriteria: proyek.kriteria.length,
    jumlahSupplier: proyek.alternatif.length,
    jumlahSelKosong,
    jumlahSupplierTidakLengkap,
    kekurangan,
  };
}
