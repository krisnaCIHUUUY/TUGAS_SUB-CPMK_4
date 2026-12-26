import { describe, expect, it } from "vitest";
import type { Kriteria, Proyek } from "@/lib/domain/proyek";
import { terapkanDataImpor } from "./apply";
import { buatRencanaImpor } from "./plan";
import type { DataImporXlsx } from "./types";

function proyekAwal(): Proyek {
  return {
    id: "p1",
    nama: "Seleksi Supplier",
    deskripsi: "Kosmetik",
    kriteria: [
      { id: "k1", nama: "Harga", tipe: "cost", bobot: 0.4 },
      { id: "k2", nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
    ],
    alternatif: [
      { id: "s1", nama: "PT A", nilai: { k1: 10, k2: 5 } },
      { id: "s2", nama: "PT B", nilai: { k1: 20, k2: 6 } },
      { id: "s3", nama: "PT C", nilai: { k1: 30 } },
    ],
    dibuatPada: "2026-01-01T00:00:00.000Z",
    diperbaruiPada: "2026-01-02T00:00:00.000Z",
  };
}

function idBerurutan(awalan: string): () => string {
  let nomor = 0;
  return () => {
    nomor += 1;
    return `${awalan}${nomor}`;
  };
}

function dataLengkap(): DataImporXlsx {
  return {
    kriteria: [
      { nama: " HARGA ", tipe: "cost", bobot: 0.5, kolom: 1 },
      { nama: "Pengiriman", tipe: "benefit", bobot: 0.5, kolom: 2 },
    ],
    supplier: [
      { nama: " pt a ", baris: 3, nilai: [100, undefined] },
      { nama: "Supplier Baru", baris: 4, nilai: [80, 4] },
    ],
  };
}

describe("terapkanDataImpor", () => {
  it("mengganti kriteria, mempertahankan id untuk nama sama, menghapus kriteria lain beserta nilainya", () => {
    const proyek = proyekAwal();
    const hasil = terapkanDataImpor(proyek, dataLengkap(), {
      buatId: idBerurutan("baru-"),
    });

    expect(hasil.kriteria).toEqual<Kriteria[]>([
      { id: "k1", nama: "HARGA", tipe: "cost", bobot: 0.5 },
      { id: "baru-1", nama: "Pengiriman", tipe: "benefit", bobot: 0.5 },
    ]);
    expect(hasil.alternatif).toEqual([
      { id: "s1", nama: "PT A", nilai: { k1: 100 } },
      { id: "s2", nama: "PT B", nilai: { k1: 20 } },
      { id: "s3", nama: "PT C", nilai: { k1: 30 } },
      { id: "baru-2", nama: "Supplier Baru", nilai: { k1: 80, "baru-1": 4 } },
    ]);
    expect(hasil.id).toBe("p1");
    expect(hasil.nama).toBe("Seleksi Supplier");
    expect(hasil.deskripsi).toBe("Kosmetik");
    expect(hasil.dibuatPada).toBe("2026-01-01T00:00:00.000Z");
    expect(hasil.diperbaruiPada).toBe("2026-01-02T00:00:00.000Z");
  });

  it("tidak memutasi proyek masukan", () => {
    const proyek = proyekAwal();
    const salinan = JSON.parse(JSON.stringify(proyek)) as Proyek;
    terapkanDataImpor(proyek, dataLengkap(), { buatId: idBerurutan("x-") });
    expect(proyek).toEqual(salinan);
  });

  it("mengganti seluruh nilai supplier senama dan mengosongkan sel kosong menjadi belum lengkap", () => {
    const proyek = proyekAwal();
    const data: DataImporXlsx = {
      kriteria: [{ nama: "harga", tipe: "cost", bobot: 1, kolom: 1 }],
      supplier: [
        { nama: "pt a", baris: 3, nilai: [undefined] },
        { nama: "  pt b  ", baris: 4, nilai: [0] },
      ],
    };
    const hasil = terapkanDataImpor(proyek, data, {
      buatId: idBerurutan("z-"),
    });
    expect(hasil.alternatif).toEqual([
      { id: "s1", nama: "PT A", nilai: {} },
      { id: "s2", nama: "PT B", nilai: { k1: 0 } },
      { id: "s3", nama: "PT C", nilai: { k1: 30 } },
    ]);
    expect(
      Object.prototype.hasOwnProperty.call(hasil.alternatif[0].nilai, "k1"),
    ).toBe(false);
    expect(hasil.alternatif[1].nilai.k1).toBe(0);
  });

  it("menambah kriteria dan supplier baru dengan id baru serta membiarkan supplier lain", () => {
    const proyek = proyekAwal();
    const data: DataImporXlsx = {
      kriteria: [
        { nama: "Harga", tipe: "cost", bobot: 0.4, kolom: 1 },
        { nama: "Kualitas", tipe: "benefit", bobot: 0.6, kolom: 2 },
        { nama: "Layanan", tipe: "benefit", bobot: 1, kolom: 3 },
      ],
      supplier: [{ nama: "PT D", baris: 3, nilai: [1, 2, 3] }],
    };
    const hasil = terapkanDataImpor(proyek, data, {
      buatId: idBerurutan("id-"),
    });
    expect(hasil.kriteria.map((item) => item.id)).toEqual(["k1", "k2", "id-1"]);
    expect(hasil.alternatif[0]).toEqual({
      id: "s1",
      nama: "PT A",
      nilai: { k1: 10, k2: 5 },
    });
    expect(hasil.alternatif[2]).toEqual({
      id: "s3",
      nama: "PT C",
      nilai: { k1: 30 },
    });
    expect(hasil.alternatif[3]).toEqual({
      id: "id-2",
      nama: "PT D",
      nilai: { k1: 1, k2: 2, "id-1": 3 },
    });
  });

  it("tetap valid untuk file tanpa supplier", () => {
    const hasil = terapkanDataImpor(
      proyekAwal(),
      {
        kriteria: [{ nama: "Harga", tipe: "cost", bobot: 1, kolom: 1 }],
        supplier: [],
      },
      { buatId: idBerurutan("q-") },
    );
    expect(hasil.kriteria).toEqual([
      { id: "k1", nama: "Harga", tipe: "cost", bobot: 1 },
    ]);
    expect(hasil.alternatif).toEqual([
      { id: "s1", nama: "PT A", nilai: { k1: 10 } },
      { id: "s2", nama: "PT B", nilai: { k1: 20 } },
      { id: "s3", nama: "PT C", nilai: { k1: 30 } },
    ]);
  });
});

describe("buatRencanaImpor", () => {
  it("menyusun pratinjau kriteria, supplier, dan supplier belum lengkap", () => {
    const proyek = proyekAwal();
    const rencana = buatRencanaImpor(proyek, dataLengkap(), {
      buatId: idBerurutan("baru-"),
    });

    expect(rencana.berubah).toBe(true);
    expect(rencana.kriteriaDitambah.map((item) => item.nama)).toEqual([
      "Pengiriman",
    ]);
    expect(rencana.kriteriaDiperbarui).toHaveLength(1);
    expect(rencana.kriteriaDiperbarui[0].id).toBe("k1");
    expect(rencana.kriteriaDiperbarui[0].sebelum.nama).toBe("Harga");
    expect(rencana.kriteriaDiperbarui[0].sesudah).toEqual({
      id: "k1",
      nama: "HARGA",
      tipe: "cost",
      bobot: 0.5,
    });
    expect(rencana.kriteriaDihapus).toEqual([
      {
        id: "k2",
        nama: "Kualitas",
        jumlahNilaiTerhapus: 2,
        namaSupplierTerdampak: ["PT A", "PT B"],
      },
    ]);
    expect(rencana.supplierDitambah).toEqual([
      { id: "baru-2", nama: "Supplier Baru" },
    ]);
    expect(rencana.supplierDiperbarui).toEqual([
      { id: "s1", nama: "PT A", namaFile: "pt a", jumlahNilaiBaru: 1 },
    ]);
    expect(rencana.supplierDibiarkan).toEqual([
      { id: "s2", nama: "PT B" },
      { id: "s3", nama: "PT C" },
    ]);
    expect(
      rencana.supplierBelumLengkap.map((item) => ({
        id: item.id,
        jumlah: item.status.jumlahBelumDiisi,
      })),
    ).toEqual([
      { id: "s1", jumlah: 1 },
      { id: "s2", jumlah: 1 },
      { id: "s3", jumlah: 1 },
    ]);
  });

  it("menandai supplier dari file dengan sel kosong sebagai belum lengkap", () => {
    const rencana = buatRencanaImpor(proyekAwal(), {
      kriteria: [
        { nama: "Harga", tipe: "cost", bobot: 0.4, kolom: 1 },
        { nama: "Kualitas", tipe: "benefit", bobot: 0.6, kolom: 2 },
      ],
      supplier: [
        { nama: "PT A", baris: 3, nilai: [10, 5] },
        { nama: "PT B", baris: 4, nilai: [20, undefined] },
      ],
    });
    expect(rencana.kriteriaDitambah).toEqual([]);
    expect(rencana.kriteriaDiperbarui).toEqual([]);
    expect(rencana.kriteriaDihapus).toEqual([]);
    expect(rencana.supplierDiperbarui.map((item) => item.id)).toEqual([
      "s1",
      "s2",
    ]);
    expect(rencana.supplierDibiarkan).toEqual([{ id: "s3", nama: "PT C" }]);
    expect(
      rencana.supplierBelumLengkap.map((item) => ({
        id: item.id,
        nama: item.nama,
        belum: item.status.jumlahBelumDiisi,
      })),
    ).toEqual([
      { id: "s2", nama: "PT B", belum: 1 },
      { id: "s3", nama: "PT C", belum: 1 },
    ]);
  });

  it("menandai tidak ada perubahan bila file sama dengan proyek", () => {
    const proyek = proyekAwal();
    const data: DataImporXlsx = {
      kriteria: [
        { nama: "Harga", tipe: "cost", bobot: 0.4, kolom: 1 },
        { nama: "Kualitas", tipe: "benefit", bobot: 0.6, kolom: 2 },
      ],
      supplier: [
        { nama: "PT A", baris: 3, nilai: [10, 5] },
        { nama: "PT B", baris: 4, nilai: [20, 6] },
      ],
    };
    const rencana = buatRencanaImpor(proyek, data, {
      buatId: idBerurutan("tidak-dipakai-"),
    });
    expect(rencana.berubah).toBe(false);
    expect(rencana.kriteriaDitambah).toEqual([]);
    expect(rencana.kriteriaDiperbarui).toEqual([]);
    expect(rencana.kriteriaDihapus).toEqual([]);
    expect(rencana.supplierDitambah).toEqual([]);
    expect(rencana.supplierDibiarkan).toEqual([{ id: "s3", nama: "PT C" }]);
    expect(rencana.supplierBelumLengkap.map((item) => item.id)).toEqual([
      "s3",
    ]);
  });
});
