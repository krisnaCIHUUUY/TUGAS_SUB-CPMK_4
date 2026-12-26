import { buatId, type Proyek, type Supplier } from "@/lib/domain/proyek";
import type { DataImporXlsx, SupplierImpor } from "./types";

export interface OpsiTerapkanImpor {
  buatId?: () => string;
}

export function kunciNama(nama: string): string {
  return nama.trim().toLowerCase();
}

function nilaiDariFile(
  supplier: SupplierImpor,
  idKriteria: string[],
): Record<string, number> {
  const nilai: Record<string, number> = {};
  idKriteria.forEach((id, indeks) => {
    const angka = supplier.nilai[indeks];
    if (angka !== undefined) nilai[id] = angka;
  });
  return nilai;
}

export function terapkanDataImpor(
  proyek: Proyek,
  data: DataImporXlsx,
  opsi: OpsiTerapkanImpor = {},
): Proyek {
  const idBaru = opsi.buatId ?? buatId;

  const kriteriaLamaPerKunci = new Map<string, string>();
  for (const kriteria of proyek.kriteria) {
    const kunci = kunciNama(kriteria.nama);
    if (!kriteriaLamaPerKunci.has(kunci)) {
      kriteriaLamaPerKunci.set(kunci, kriteria.id);
    }
  }

  const idKriteria: string[] = [];
  const kriteriaBaru = data.kriteria.map((item) => {
    const id = kriteriaLamaPerKunci.get(kunciNama(item.nama)) ?? idBaru();
    idKriteria.push(id);
    return {
      id,
      nama: item.nama.trim(),
      tipe: item.tipe,
      bobot: item.bobot,
    };
  });
  const idKriteriaTersisa = new Set(idKriteria);

  const supplierFilePerKunci = new Map<string, SupplierImpor>();
  for (const supplier of data.supplier) {
    supplierFilePerKunci.set(kunciNama(supplier.nama), supplier);
  }

  const kunciSupplierTerpakai = new Set<string>();
  const alternatifBaru: Supplier[] = proyek.alternatif.map((supplier) => {
    const kunci = kunciNama(supplier.nama);
    const dariFile = supplierFilePerKunci.get(kunci);
    if (dariFile) {
      kunciSupplierTerpakai.add(kunci);
      return {
        id: supplier.id,
        nama: supplier.nama,
        nilai: nilaiDariFile(dariFile, idKriteria),
      };
    }

    const nilaiTersisa: Record<string, number> = {};
    for (const [kriteriaId, nilai] of Object.entries(supplier.nilai)) {
      if (idKriteriaTersisa.has(kriteriaId)) {
        nilaiTersisa[kriteriaId] = nilai;
      }
    }
    return { id: supplier.id, nama: supplier.nama, nilai: nilaiTersisa };
  });

  for (const supplier of data.supplier) {
    const kunci = kunciNama(supplier.nama);
    if (kunciSupplierTerpakai.has(kunci)) continue;
    kunciSupplierTerpakai.add(kunci);
    alternatifBaru.push({
      id: idBaru(),
      nama: supplier.nama.trim(),
      nilai: nilaiDariFile(supplier, idKriteria),
    });
  }

  return {
    ...proyek,
    kriteria: kriteriaBaru,
    alternatif: alternatifBaru,
  };
}
