import type { HasilPrasyaratPerhitungan } from "../domain/kelengkapan";
import type { TipeKriteria } from "../domain/proyek";

export interface KolomTabel {
  kunci: string;
  label: string;
  keterangan?: string;
  tipe?: TipeKriteria;
  rata?: "kiri" | "kanan";
}

export interface SelTabel {
  teks: string;
  substitusi?: string;
  peringatan?: boolean;
}

export interface BarisTabel {
  kunci: string;
  kepala: string;
  subkepala?: string;
  sel: SelTabel[];
  peringatan?: boolean;
}

export interface KakiTabel {
  kepala: string;
  sel: string[];
}

export interface TabelLangkah {
  keterangan: string;
  judulKolomBaris: string;
  kolom: KolomTabel[];
  baris: BarisTabel[];
  kaki?: KakiTabel[];
}

export interface LangkahTopsis {
  nomor: number;
  judul: string;
  rumus: string;
  keterangan: string;
  tabel: TabelLangkah;
  catatan: string[];
}

export type JenisPeringatanTopsis = "bobot" | "kolomNol" | "preferensiNol";

export interface PeringatanTopsis {
  jenis: JenisPeringatanTopsis;
  pesan: string;
}

export interface BarisRanking {
  peringkat: number;
  supplierId: string;
  nama: string;
  nilaiV: number;
  dPlus: number;
  dMinus: number;
  seri: boolean;
}

export interface RingkasanTopsis {
  jumlahKriteria: number;
  jumlahSupplier: number;
  totalBobot: number;
}

export interface HasilTopsisSiap {
  siap: true;
  prasyarat: HasilPrasyaratPerhitungan;
  peringatan: PeringatanTopsis[];
  langkah: LangkahTopsis[];
  ranking: BarisRanking[];
  ringkasan: RingkasanTopsis;
}

export interface HasilTopsisBelumSiap {
  siap: false;
  prasyarat: HasilPrasyaratPerhitungan;
  peringatan: [];
  langkah: [];
  ranking: null;
  ringkasan: null;
}

export type HasilTopsis = HasilTopsisSiap | HasilTopsisBelumSiap;
