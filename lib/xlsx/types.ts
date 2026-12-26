import type { StatusKelengkapanSupplier } from "@/lib/domain/kelengkapan";
import type { Kriteria, Proyek, TipeKriteria } from "@/lib/domain/proyek";

export type GridXlsx = unknown[][];

export interface KesalahanXlsx {
  sel: string | null;
  pesan: string;
}

export function formatKesalahanXlsx(kesalahan: KesalahanXlsx): string {
  return kesalahan.sel
    ? `${kesalahan.sel}: ${kesalahan.pesan}`
    : kesalahan.pesan;
}

export interface KriteriaImpor {
  nama: string;
  tipe: TipeKriteria;
  bobot: number;
  kolom: number;
}

export interface SupplierImpor {
  nama: string;
  baris: number;
  nilai: Array<number | undefined>;
}

export interface DataImporXlsx {
  kriteria: KriteriaImpor[];
  supplier: SupplierImpor[];
}

export type HasilValidasiXlsx =
  | { valid: true; data: DataImporXlsx }
  | { valid: false; kesalahan: KesalahanXlsx[] };

export interface KriteriaDiperbarui {
  id: string;
  sebelum: Kriteria;
  sesudah: Kriteria;
}

export interface KriteriaDihapus {
  id: string;
  nama: string;
  jumlahNilaiTerhapus: number;
  namaSupplierTerdampak: string[];
}

export interface SupplierDitambah {
  id: string;
  nama: string;
}

export interface SupplierDiperbarui {
  id: string;
  nama: string;
  namaFile: string;
  jumlahNilaiBaru: number;
}

export interface SupplierDibiarkan {
  id: string;
  nama: string;
}

export interface SupplierBelumLengkap {
  id: string;
  nama: string;
  status: StatusKelengkapanSupplier;
}

export interface RencanaImporXlsx {
  data: DataImporXlsx;
  proyekHasil: Proyek;
  kriteriaDitambah: Kriteria[];
  kriteriaDiperbarui: KriteriaDiperbarui[];
  kriteriaDihapus: KriteriaDihapus[];
  supplierDitambah: SupplierDitambah[];
  supplierDiperbarui: SupplierDiperbarui[];
  supplierDibiarkan: SupplierDibiarkan[];
  supplierBelumLengkap: SupplierBelumLengkap[];
  berubah: boolean;
}
