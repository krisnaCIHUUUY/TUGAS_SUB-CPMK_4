import {
  hapusKriteriaDariProyek,
  tambahKriteriaKeProyek,
  ubahKriteriaDiProyek,
  validasiKriteria,
  type KriteriaInput,
} from "./kriteria";
import {
  apakahNilaiValid,
  aturNilaiSupplier,
  bacaNilai,
  kunciSelNilai,
} from "./nilai";
import { validasiProyek, type Proyek } from "./proyek";
import {
  hapusSupplierDariProyek,
  tambahSupplierKeProyek,
  ubahSupplierDiProyek,
  validasiSupplier,
  type SupplierInput,
} from "./supplier";

export interface DraftNilai {
  supplierId: string;
  kriteriaId: string;
  teks: string;
  pesan: string | null;
}

export interface StateSalinanKerja {
  salinan: Proyek;
  tersimpan: Proyek;
  dirty: boolean;
  sedangMenyimpan: boolean;
  galatSimpan: string | null;
  draftNilai: Record<string, DraftNilai>;
}

export type AksiSalinanKerja =
  | { type: "tambahKriteria"; input: KriteriaInput; id?: string }
  | { type: "ubahKriteria"; id: string; input: KriteriaInput }
  | { type: "hapusKriteria"; id: string }
  | { type: "tambahSupplier"; input: SupplierInput; id?: string }
  | { type: "ubahSupplier"; id: string; input: SupplierInput }
  | { type: "hapusSupplier"; id: string }
  | { type: "ketikNilai"; supplierId: string; kriteriaId: string; teks: string }
  | { type: "rapikanNilai"; supplierId: string; kriteriaId: string }
  | { type: "mulaiSimpan" }
  | { type: "simpanBerhasil"; proyek: Proyek; salinanTersimpan: Proyek }
  | { type: "simpanGagal"; pesan: string }
  | { type: "imporBerhasil"; proyek: Proyek };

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
    draftNilai: {},
  };
}

export function hitungNilaiTidakValid(state: StateSalinanKerja): number {
  return Object.values(state.draftNilai).filter(
    (draft) => draft.pesan !== null,
  ).length;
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

function tanpaDraft(
  draftNilai: Record<string, DraftNilai>,
  predikat: (draft: DraftNilai) => boolean,
): Record<string, DraftNilai> {
  const hasil = { ...draftNilai };
  for (const [kunci, draft] of Object.entries(hasil)) {
    if (predikat(draft)) delete hasil[kunci];
  }
  return hasil;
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
      return {
        ...perbaruiSalinan(
          state,
          hapusKriteriaDariProyek(state.salinan, aksi.id),
        ),
        draftNilai: tanpaDraft(
          state.draftNilai,
          (draft) => draft.kriteriaId === aksi.id,
        ),
      };
    case "tambahSupplier":
      return perbaruiSalinan(
        state,
        tambahSupplierKeProyek(state.salinan, aksi.input, { id: aksi.id }),
      );
    case "ubahSupplier":
      return perbaruiSalinan(
        state,
        ubahSupplierDiProyek(state.salinan, aksi.id, aksi.input),
      );
    case "hapusSupplier":
      return {
        ...perbaruiSalinan(
          state,
          hapusSupplierDariProyek(state.salinan, aksi.id),
        ),
        draftNilai: tanpaDraft(
          state.draftNilai,
          (draft) => draft.supplierId === aksi.id,
        ),
      };
    case "ketikNilai": {
      const kunci = kunciSelNilai(aksi.supplierId, aksi.kriteriaId);
      const hasil = bacaNilai(aksi.teks);
      const draftNilai = { ...state.draftNilai };
      let salinan = state.salinan;

      if (hasil.status === "tidakValid") {
        // Nilai tidak valid tidak pernah masuk proyek; sel dianggap belum diisi sampai diperbaiki.
        salinan = aturNilaiSupplier(
          salinan,
          aksi.supplierId,
          aksi.kriteriaId,
          undefined,
        );
        draftNilai[kunci] = {
          supplierId: aksi.supplierId,
          kriteriaId: aksi.kriteriaId,
          teks: aksi.teks,
          pesan: hasil.pesan,
        };
      } else {
        salinan = aturNilaiSupplier(
          salinan,
          aksi.supplierId,
          aksi.kriteriaId,
          hasil.status === "valid" ? hasil.nilai : undefined,
        );
        if (hasil.status === "valid") {
          draftNilai[kunci] = {
            supplierId: aksi.supplierId,
            kriteriaId: aksi.kriteriaId,
            teks: aksi.teks,
            pesan: null,
          };
        } else {
          delete draftNilai[kunci];
        }
      }

      return { ...perbaruiSalinan(state, salinan), draftNilai };
    }
    case "rapikanNilai": {
      const kunci = kunciSelNilai(aksi.supplierId, aksi.kriteriaId);
      const draft = state.draftNilai[kunci];
      if (!draft || draft.pesan !== null) return state;
      return {
        ...state,
        draftNilai: tanpaDraft(
          state.draftNilai,
          (item) =>
            item.supplierId === aksi.supplierId &&
            item.kriteriaId === aksi.kriteriaId,
        ),
      };
    }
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
        draftNilai: tanpaDraft(
          state.draftNilai,
          (draft) => draft.pesan === null,
        ),
      };
    }
    case "simpanGagal":
      return { ...state, sedangMenyimpan: false, galatSimpan: aksi.pesan };
    case "imporBerhasil":
      return buatStateSalinanKerja(aksi.proyek);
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
  for (const supplier of proyek.alternatif) {
    const hasil = validasiSupplier(
      { nama: supplier.nama },
      proyek.alternatif,
      supplier.id,
    );
    if (!hasil.valid) {
      const pesan = Object.values(hasil.errors)[0] ?? "tidak valid";
      const nama = supplier.nama.trim() || "(tanpa nama)";
      return `Supplier "${nama}": ${pesan}`;
    }
    for (const [kriteriaId, nilai] of Object.entries(supplier.nilai)) {
      if (!apakahNilaiValid(nilai)) {
        const kriteria = proyek.kriteria.find((item) => item.id === kriteriaId);
        const namaKriteria = kriteria?.nama ?? kriteriaId;
        return `Nilai supplier "${supplier.nama.trim() || "(tanpa nama)"}" untuk kriteria "${namaKriteria}" tidak valid.`;
      }
    }
  }
  return null;
}
