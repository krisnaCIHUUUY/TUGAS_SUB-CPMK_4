export type TipeKriteria = "benefit" | "cost";

export interface Kriteria {
  id: string;
  nama: string;
  tipe: TipeKriteria;
  bobot: number;
}

export interface Supplier {
  id: string;
  nama: string;
  nilai: Record<string, number>;
}

export interface Proyek {
  id: string;
  nama: string;
  deskripsi: string;
  kriteria: Kriteria[];
  alternatif: Supplier[];
  dibuatPada: string;
  diperbaruiPada: string;
}

export interface ProyekInput {
  nama: string;
  deskripsi?: string;
}

export interface HasilValidasiProyek {
  valid: boolean;
  errors: {
    nama?: string;
  };
}

export function buatId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function validasiProyek(input: ProyekInput): HasilValidasiProyek {
  const errors: HasilValidasiProyek["errors"] = {};
  if (input.nama.trim().length === 0) {
    errors.nama = "Nama proyek wajib diisi.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function buatProyekBaru(
  input: ProyekInput,
  opsi: { id?: string; sekarang?: Date } = {},
): Proyek {
  const validasi = validasiProyek(input);
  if (!validasi.valid) {
    throw new Error(Object.values(validasi.errors)[0] ?? "Data proyek tidak valid.");
  }

  const waktu = (opsi.sekarang ?? new Date()).toISOString();
  return {
    id: opsi.id ?? buatId(),
    nama: input.nama.trim(),
    deskripsi: (input.deskripsi ?? "").trim(),
    kriteria: [],
    alternatif: [],
    dibuatPada: waktu,
    diperbaruiPada: waktu,
  };
}
