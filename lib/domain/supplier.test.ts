import { describe, expect, it } from "vitest";
import type { Proyek, Supplier } from "./proyek";
import {
  hapusSupplierDariProyek,
  tambahSupplierKeProyek,
  ubahSupplierDiProyek,
  validasiSupplier,
} from "./supplier";

const supplierA: Supplier = {
  id: "s1",
  nama: "PT A",
  nilai: { k1: 10 },
};

const proyekDasar: Proyek = {
  id: "p1",
  nama: "Proyek",
  deskripsi: "",
  kriteria: [{ id: "k1", nama: "Harga", tipe: "cost", bobot: 0.4 }],
  alternatif: [
    supplierA,
    { id: "s2", nama: "PT B", nilai: { k1: 20 } },
  ],
  dibuatPada: "2026-01-01T00:00:00.000Z",
  diperbaruiPada: "2026-01-01T00:00:00.000Z",
};

describe("validasiSupplier", () => {
  it("menerima nama supplier yang valid", () => {
    const hasil = validasiSupplier({ nama: "  PT Baru  " }, proyekDasar.alternatif);
    expect(hasil.valid).toBe(true);
    expect(hasil.errors).toEqual({});
  });

  it("menolak nama kosong setelah trim", () => {
    const hasil = validasiSupplier({ nama: "   " }, proyekDasar.alternatif);
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.nama).toBeTruthy();
  });

  it("menolak nama duplikat case-insensitive setelah trim", () => {
    for (const nama of ["pt a", "  PT A  ", "Pt B"]) {
      const hasil = validasiSupplier({ nama }, proyekDasar.alternatif);
      expect(hasil.valid).toBe(false);
      expect(hasil.errors.nama).toBeTruthy();
    }
  });

  it("mengizinkan nama sendiri saat mengubah supplier", () => {
    const hasil = validasiSupplier(
      { nama: " pt a " },
      proyekDasar.alternatif,
      "s1",
    );
    expect(hasil.valid).toBe(true);
  });
});

describe("operasi supplier pada proyek", () => {
  it("menambah supplier dengan nama terpangkas dan nilai kosong", () => {
    const baru = tambahSupplierKeProyek(
      proyekDasar,
      { nama: "  PT C  " },
      { id: "s3" },
    );
    expect(baru.alternatif).toHaveLength(3);
    expect(baru.alternatif[2]).toEqual({ id: "s3", nama: "PT C", nilai: {} });
    expect(proyekDasar.alternatif).toHaveLength(2);
  });

  it("menolak menambah supplier duplikat atau kosong", () => {
    expect(() =>
      tambahSupplierKeProyek(proyekDasar, { nama: "pt b" }),
    ).toThrow();
    expect(() =>
      tambahSupplierKeProyek(proyekDasar, { nama: "" }),
    ).toThrow();
  });

  it("mengubah nama supplier tanpa mengubah id dan nilai", () => {
    const baru = ubahSupplierDiProyek(proyekDasar, "s1", { nama: "  PT A Jaya  " });
    expect(baru.alternatif[0]).toEqual({ id: "s1", nama: "PT A Jaya", nilai: { k1: 10 } });
    expect(baru.alternatif[1]).toEqual(proyekDasar.alternatif[1]);
  });

  it("menolak ubah nama menjadi duplikat atau untuk id tak dikenal", () => {
    expect(() => ubahSupplierDiProyek(proyekDasar, "s1", { nama: "PT B" })).toThrow();
    expect(() => ubahSupplierDiProyek(proyekDasar, "s1", { nama: "  " })).toThrow();
    expect(() => ubahSupplierDiProyek(proyekDasar, "tidak-ada", { nama: "PT C" })).toThrow();
  });

  it("menghapus hanya supplier yang diminta", () => {
    const baru = hapusSupplierDariProyek(proyekDasar, "s1");
    expect(baru.alternatif).toEqual([
      { id: "s2", nama: "PT B", nilai: { k1: 20 } },
    ]);
    expect(hapusSupplierDariProyek(proyekDasar, "tidak-ada")).toBe(proyekDasar);
  });
});
