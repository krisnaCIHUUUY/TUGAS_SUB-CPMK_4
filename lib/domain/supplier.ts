import { buatId, type Proyek, type Supplier } from "./proyek";

export interface SupplierInput {
  nama: string;
}

export interface HasilValidasiSupplier {
  valid: boolean;
  errors: {
    nama?: string;
  };
}

export const PESAN_NAMA_SUPPLIER_KOSONG = "Nama supplier wajib diisi.";
export const PESAN_NAMA_SUPPLIER_DUPLIKAT = "Nama supplier sudah digunakan.";

function rapikanNama(nama: string): string {
  return nama.trim();
}

function kunciNama(nama: string): string {
  return rapikanNama(nama).toLowerCase();
}

export function validasiSupplier(
  input: SupplierInput,
  daftarSupplier: readonly Pick<Supplier, "id" | "nama">[],
  idDikecualikan?: string,
): HasilValidasiSupplier {
  const errors: HasilValidasiSupplier["errors"] = {};
  const namaBersih = rapikanNama(input.nama);

  if (namaBersih.length === 0) {
    errors.nama = PESAN_NAMA_SUPPLIER_KOSONG;
  } else {
    const kunci = kunciNama(input.nama);
    const duplikat = daftarSupplier.some(
      (supplier) =>
        supplier.id !== idDikecualikan && kunciNama(supplier.nama) === kunci,
    );
    if (duplikat) {
      errors.nama = PESAN_NAMA_SUPPLIER_DUPLIKAT;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

function sebagaiSupplier(
  input: SupplierInput,
  id: string,
  daftarSupplier: readonly Pick<Supplier, "id" | "nama">[],
  idDikecualikan?: string,
): Supplier {
  const hasil = validasiSupplier(input, daftarSupplier, idDikecualikan);
  if (!hasil.valid) {
    throw new Error(
      Object.values(hasil.errors)[0] ?? "Data supplier tidak valid.",
    );
  }
  return { id, nama: rapikanNama(input.nama), nilai: {} };
}

export function tambahSupplierKeProyek(
  proyek: Proyek,
  input: SupplierInput,
  opsi: { id?: string } = {},
): Proyek {
  const supplier = sebagaiSupplier(
    input,
    opsi.id ?? buatId(),
    proyek.alternatif,
  );
  return { ...proyek, alternatif: [...proyek.alternatif, supplier] };
}

export function ubahSupplierDiProyek(
  proyek: Proyek,
  id: string,
  input: SupplierInput,
): Proyek {
  const indeks = proyek.alternatif.findIndex((supplier) => supplier.id === id);
  if (indeks === -1) {
    throw new Error("Supplier tidak ditemukan.");
  }
  const nama = rapikanNama(input.nama);
  const hasil = validasiSupplier({ nama }, proyek.alternatif, id);
  if (!hasil.valid) {
    throw new Error(
      Object.values(hasil.errors)[0] ?? "Data supplier tidak valid.",
    );
  }
  return {
    ...proyek,
    alternatif: proyek.alternatif.map((supplier, i) =>
      i === indeks ? { ...supplier, nama } : supplier,
    ),
  };
}

export function hapusSupplierDariProyek(proyek: Proyek, id: string): Proyek {
  if (!proyek.alternatif.some((supplier) => supplier.id === id)) {
    return proyek;
  }
  return {
    ...proyek,
    alternatif: proyek.alternatif.filter((supplier) => supplier.id !== id),
  };
}
