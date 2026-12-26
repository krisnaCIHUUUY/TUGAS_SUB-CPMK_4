import {
  buatId,
  type Kriteria,
  type Proyek,
  type TipeKriteria,
} from "./proyek";

export interface KriteriaInput {
  nama: string;
  tipe: unknown;
  bobot: unknown;
}

export interface HasilValidasiKriteria {
  valid: boolean;
  errors: {
    nama?: string;
    tipe?: string;
    bobot?: string;
  };
}

export const PESAN_NAMA_KRITERIA_KOSONG = "Nama kriteria wajib diisi.";
export const PESAN_NAMA_KRITERIA_DUPLIKAT = "Nama kriteria sudah digunakan.";
export const PESAN_TIPE_KRITERIA = "Tipe kriteria harus benefit atau cost.";
export const PESAN_BOBOT_KRITERIA =
  "Bobot harus berupa angka lebih dari 0.";

function rapikanNama(nama: string): string {
  return nama.trim();
}

function kunciNama(nama: string): string {
  return rapikanNama(nama).toLowerCase();
}

export function apakahTipeKriteria(nilai: unknown): nilai is TipeKriteria {
  return nilai === "benefit" || nilai === "cost";
}

export function apakahBobotValid(nilai: unknown): nilai is number {
  return typeof nilai === "number" && Number.isFinite(nilai) && nilai > 0;
}

export function bacaBobot(teks: string): number {
  const bersih = teks.trim();
  if (bersih.length === 0) return Number.NaN;
  return Number(bersih);
}

export function validasiKriteria(
  input: KriteriaInput,
  daftarKriteria: readonly Pick<Kriteria, "id" | "nama">[],
  idDikecualikan?: string,
): HasilValidasiKriteria {
  const errors: HasilValidasiKriteria["errors"] = {};
  const namaBersih = rapikanNama(input.nama);

  if (namaBersih.length === 0) {
    errors.nama = PESAN_NAMA_KRITERIA_KOSONG;
  } else {
    const kunci = kunciNama(input.nama);
    const duplikat = daftarKriteria.some(
      (kriteria) =>
        kriteria.id !== idDikecualikan && kunciNama(kriteria.nama) === kunci,
    );
    if (duplikat) {
      errors.nama = PESAN_NAMA_KRITERIA_DUPLIKAT;
    }
  }

  if (!apakahTipeKriteria(input.tipe)) {
    errors.tipe = PESAN_TIPE_KRITERIA;
  }

  if (!apakahBobotValid(input.bobot)) {
    errors.bobot = PESAN_BOBOT_KRITERIA;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

function sebagaiKriteria(
  input: KriteriaInput,
  id: string,
  daftarKriteria: readonly Pick<Kriteria, "id" | "nama">[],
  idDikecualikan?: string,
): Kriteria {
  const hasil = validasiKriteria(input, daftarKriteria, idDikecualikan);
  if (!hasil.valid) {
    throw new Error(
      Object.values(hasil.errors)[0] ?? "Data kriteria tidak valid.",
    );
  }
  return {
    id,
    nama: rapikanNama(input.nama),
    tipe: input.tipe as TipeKriteria,
    bobot: input.bobot as number,
  };
}

export function tambahKriteriaKeProyek(
  proyek: Proyek,
  input: KriteriaInput,
  opsi: { id?: string } = {},
): Proyek {
  const kriteria = sebagaiKriteria(
    input,
    opsi.id ?? buatId(),
    proyek.kriteria,
  );
  return { ...proyek, kriteria: [...proyek.kriteria, kriteria] };
}

export function ubahKriteriaDiProyek(
  proyek: Proyek,
  id: string,
  input: KriteriaInput,
): Proyek {
  const indeks = proyek.kriteria.findIndex((item) => item.id === id);
  if (indeks === -1) {
    throw new Error("Kriteria tidak ditemukan.");
  }
  const kriteria = sebagaiKriteria(input, id, proyek.kriteria, id);
  return {
    ...proyek,
    kriteria: proyek.kriteria.map((item, i) => (i === indeks ? kriteria : item)),
  };
}

export function hapusKriteriaDariProyek(proyek: Proyek, id: string): Proyek {
  if (!proyek.kriteria.some((item) => item.id === id)) {
    return proyek;
  }
  return {
    ...proyek,
    kriteria: proyek.kriteria.filter((item) => item.id !== id),
    alternatif: proyek.alternatif.map((supplier) => {
      if (!(id in supplier.nilai)) return supplier;
      const nilai = Object.fromEntries(
        Object.entries(supplier.nilai).filter(([kunci]) => kunci !== id),
      );
      return { ...supplier, nilai };
    }),
  };
}
