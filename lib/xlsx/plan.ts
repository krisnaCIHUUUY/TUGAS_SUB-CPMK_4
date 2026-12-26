import { hitungKelengkapanSupplier } from "@/lib/domain/kelengkapan";
import type { Kriteria, Proyek } from "@/lib/domain/proyek";
import { apakahSamaProyek } from "@/lib/domain/working-copy";
import { kunciNama, terapkanDataImpor, type OpsiTerapkanImpor } from "./apply";
import type {
  DataImporXlsx,
  KriteriaDihapus,
  KriteriaDiperbarui,
  RencanaImporXlsx,
  SupplierBelumLengkap,
  SupplierDibiarkan,
  SupplierDitambah,
  SupplierDiperbarui,
} from "./types";

export function buatRencanaImpor(
  proyek: Proyek,
  data: DataImporXlsx,
  opsi: OpsiTerapkanImpor = {},
): RencanaImporXlsx {
  const proyekHasil = terapkanDataImpor(proyek, data, opsi);

  const kriteriaLamaPerKunci = new Map<string, Kriteria>();
  for (const kriteria of proyek.kriteria) {
    const kunci = kunciNama(kriteria.nama);
    if (!kriteriaLamaPerKunci.has(kunci)) {
      kriteriaLamaPerKunci.set(kunci, kriteria);
    }
  }
  const kunciKriteriaFile = new Set(
    data.kriteria.map((kriteria) => kunciNama(kriteria.nama)),
  );

  const kriteriaDitambah: Kriteria[] = [];
  const kriteriaDiperbarui: KriteriaDiperbarui[] = [];
  proyekHasil.kriteria.forEach((sesudah, indeks) => {
    const itemFile = data.kriteria[indeks];
    const sebelum = kriteriaLamaPerKunci.get(kunciNama(itemFile.nama));
    if (!sebelum) {
      kriteriaDitambah.push(sesudah);
      return;
    }
    if (
      sebelum.nama !== sesudah.nama ||
      sebelum.tipe !== sesudah.tipe ||
      sebelum.bobot !== sesudah.bobot
    ) {
      kriteriaDiperbarui.push({ id: sesudah.id, sebelum, sesudah });
    }
  });

  const kriteriaDihapus: KriteriaDihapus[] = proyek.kriteria
    .filter((kriteria) => !kunciKriteriaFile.has(kunciNama(kriteria.nama)))
    .map((kriteria) => {
      const namaSupplierTerdampak = proyek.alternatif
        .filter((supplier) =>
          Object.prototype.hasOwnProperty.call(supplier.nilai, kriteria.id),
        )
        .map((supplier) => supplier.nama);
      return {
        id: kriteria.id,
        nama: kriteria.nama,
        jumlahNilaiTerhapus: namaSupplierTerdampak.length,
        namaSupplierTerdampak,
      };
    });

  const supplierFilePerKunci = new Map(
    data.supplier.map((supplier) => [kunciNama(supplier.nama), supplier]),
  );
  const jumlahSupplierLama = proyek.alternatif.length;
  const supplierDitambah: SupplierDitambah[] = proyekHasil.alternatif
    .slice(jumlahSupplierLama)
    .map((supplier) => ({ id: supplier.id, nama: supplier.nama }));

  const supplierDiperbarui: SupplierDiperbarui[] = [];
  const supplierDibiarkan: SupplierDibiarkan[] = [];
  for (const supplier of proyek.alternatif) {
    const dariFile = supplierFilePerKunci.get(kunciNama(supplier.nama));
    if (dariFile) {
      supplierDiperbarui.push({
        id: supplier.id,
        nama: supplier.nama,
        namaFile: dariFile.nama.trim(),
        jumlahNilaiBaru: dariFile.nilai.filter(
          (nilai) => nilai !== undefined,
        ).length,
      });
    } else {
      supplierDibiarkan.push({ id: supplier.id, nama: supplier.nama });
    }
  }

  const supplierBelumLengkap: SupplierBelumLengkap[] = proyekHasil.alternatif
    .map((supplier) => ({
      id: supplier.id,
      nama: supplier.nama,
      status: hitungKelengkapanSupplier(supplier, proyekHasil.kriteria),
    }))
    .filter((item) => !item.status.lengkap);

  return {
    data,
    proyekHasil,
    kriteriaDitambah,
    kriteriaDiperbarui,
    kriteriaDihapus,
    supplierDitambah,
    supplierDiperbarui,
    supplierDibiarkan,
    supplierBelumLengkap,
    berubah: !apakahSamaProyek(proyek, proyekHasil),
  };
}
