import {
  hapusKriteriaDariProyek,
  tambahKriteriaKeProyek,
  ubahKriteriaDiProyek,
  validasiKriteria,
  type KriteriaInput,
} from "./kriteria";
import { validasiProyek, type Proyek } from "./proyek";

export interface StateSalinanKerja {
  salinan: Proyek;
  tersimpan: Proyek;
  dirty: boolean;
  sedangMenyimpan: boolean;
  galatSimpan: string | null;
}

export type AksiSalinanKerja =
  | { type: "tambahKriteria"; input: KriteriaInput; id?: string }
  | { type: "ubahKriteria"; id: string; input: KriteriaInput }
  | { type: "hapusKriteria"; id: string }
  | { type: "mulaiSimpan" }
  | { type: "simpanBerhasil"; proyek: Proyek; salinanTersimpan: Proyek }
  | { type: "simpanGagal"; pesan: string };

function kanonik(proyek: Proyek): string {
  return JSON.stringify({
    id: proyek.id,
    nama: proyek.nama,
    deskripsi: proyek.deskripsi,
    kriteria: proyek.kriteria,
    alternatif: proyek.alternatif.map((supplier) => ({
      id: supplier.id,
      nama: supplier.nama,
      nilai: Object.entries(supplier.nilai).sort(([a], [b]) => a.localeCompare(b)),
    })),
    dibuatPada: proyek.dibuatPada,
    diperbaruiPada: proyek.diperbaruiPada,
  });
}

export function apakahSamaProyek(a: Proyek, b: Proyek): boolean {
  return kanonik(a) === kanonik(b);
}

export function buatStateSalinanKerja(proyek: Proyek): StateSalinanKerja {
  return {
    salinan: proyek,
    tersimpan: proyek,
    dirty: false,
    sedangMenyimpan: false,
    galatSimpan: null,
  };
}

function perbaruiSalinan(
  state: StateSalinanKerja,
  salinan: Proyek,
): StateSalinanKerja {
  return {
    ...state,
    salinan,
    dirty: !apakahSamaProyek(salinan, state.tersimpan),
  };
}

export function reducerSalinanKerja(
  state: StateSalinanKerja,
  aksi: AksiSalinanKerja,
): StateSalinanKerja {
  switch (aksi.type) {
    case "tambahKriteria":
      return perbaruiSalinan(
        state,
        tambahKriteriaKeProyek(state.salinan, aksi.input, { id: aksi.id }),
      );
    case "ubahKriteria":
      return perbaruiSalinan(
        state,
        ubahKriteriaDiProyek(state.salinan, aksi.id, aksi.input),
      );
    case "hapusKriteria":
      return perbaruiSalinan(
        state,
        hapusKriteriaDariProyek(state.salinan, aksi.id),
      );
    case "mulaiSimpan":
      return { ...state, sedangMenyimpan: true, galatSimpan: null };
    case "simpanBerhasil": {
      const salinanBerubahSelamaSimpan = !apakahSamaProyek(
        state.salinan,
        aksi.salinanTersimpan,
      );
      return {
        ...state,
        tersimpan: aksi.proyek,
        salinan: salinanBerubahSelamaSimpan ? state.salinan : aksi.proyek,
        dirty: salinanBerubahSelamaSimpan,
        sedangMenyimpan: false,
        galatSimpan: null,
      };
    }
    case "simpanGagal":
      return { ...state, sedangMenyimpan: false, galatSimpan: aksi.pesan };
  }
}

export function periksaKelayakanSimpan(proyek: Proyek): string | null {
  const validasi = validasiProyek(proyek);
  if (!validasi.valid) {
    return validasi.errors.nama ?? "Data proyek tidak valid.";
  }
  for (const kriteria of proyek.kriteria) {
    const hasil = validasiKriteria(kriteria, proyek.kriteria, kriteria.id);
    if (!hasil.valid) {
      const pesan = Object.values(hasil.errors)[0] ?? "tidak valid";
      const nama = kriteria.nama.trim() || "(tanpa nama)";
      return `Kriteria "${nama}": ${pesan}`;
    }
  }
  return null;
}
