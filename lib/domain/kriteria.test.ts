import { describe, expect, it } from "vitest";
import type { Proyek } from "./proyek";
import {
  bacaBobot,
  hapusKriteriaDariProyek,
  tambahKriteriaKeProyek,
  ubahKriteriaDiProyek,
  validasiKriteria,
} from "./kriteria";

const proyekDasar: Proyek = {
  id: "p1",
  nama: "Proyek",
  deskripsi: "",
  kriteria: [],
  alternatif: [],
  dibuatPada: "2026-01-01T00:00:00.000Z",
  diperbaruiPada: "2026-01-01T00:00:00.000Z",
};

describe("validasiKriteria", () => {
  it("menerima kriteria dengan nama, tipe, dan bobot valid", () => {
    const hasil = validasiKriteria(
      { nama: "  Kualitas ", tipe: "benefit", bobot: 0.5 },
      [],
    );
    expect(hasil.valid).toBe(true);
    expect(hasil.errors).toEqual({});
  });

  it("menolak nama kosong setelah trim", () => {
    const hasil = validasiKriteria({ nama: "   ", tipe: "cost", bobot: 1 }, []);
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.nama).toBeTruthy();
  });

  it("menolak nama duplikat case-insensitive setelah trim", () => {
    const daftar = [{ id: "k1", nama: "Harga", tipe: "cost" as const, bobot: 1 }];
    expect(
      validasiKriteria({ nama: "  HARGA  ", tipe: "benefit", bobot: 2 }, daftar).errors
        .nama,
    ).toBeTruthy();
    expect(
      validasiKriteria({ nama: " harga ", tipe: "benefit", bobot: 2 }, daftar, "k1")
        .valid,
    ).toBe(true);
  });

  it("menolak tipe selain benefit atau cost", () => {
    for (const tipe of ["", "Benefit", "netral", undefined]) {
      const hasil = validasiKriteria({ nama: "A", tipe, bobot: 1 }, []);
      expect(hasil.valid).toBe(false);
      expect(hasil.errors.tipe).toBeTruthy();
    }
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, "0.5", null])(
    "menolak bobot tidak valid: %s",
    (bobot) => {
      const hasil = validasiKriteria({ nama: "A", tipe: "benefit", bobot }, []);
      expect(hasil.valid).toBe(false);
      expect(hasil.errors.bobot).toBeTruthy();
    },
  );
});

describe("bacaBobot", () => {
  it("membaca angka dengan titik desimal dan spasi tepi", () => {
    expect(bacaBobot(" 0.25 ")).toBe(0.25);
    expect(bacaBobot("12")).toBe(12);
  });

  it.each(["", "   ", "abc", "1,5", "NaN"])(
    "mengembalikan NaN untuk teks %j",
    (teks) => {
      expect(Number.isNaN(bacaBobot(teks))).toBe(true);
    },
  );
});

describe("mutasi kriteria pada proyek", () => {
  it("menambah kriteria dengan nama ter-trim tanpa mengubah proyek asal", () => {
    const hasil = tambahKriteriaKeProyek(
      proyekDasar,
      { nama: "  Harga  ", tipe: "cost", bobot: 0.4 },
      { id: "k-baru" },
    );
    expect(hasil.kriteria).toEqual([
      { id: "k-baru", nama: "Harga", tipe: "cost", bobot: 0.4 },
    ]);
    expect(proyekDasar.kriteria).toEqual([]);
    expect(hasil).not.toBe(proyekDasar);
  });

  it("menolak tambah kriteria yang tidak valid", () => {
    expect(() =>
      tambahKriteriaKeProyek(proyekDasar, {
        nama: " ",
        tipe: "benefit",
        bobot: 1,
      }),
    ).toThrow();
    expect(() =>
      tambahKriteriaKeProyek(proyekDasar, {
        nama: "A",
        tipe: "benefit",
        bobot: 0,
      }),
    ).toThrow();
  });

  it("mengubah kriteria mempertahankan id dan urutan", () => {
    const awal = tambahKriteriaKeProyek(
      tambahKriteriaKeProyek(
        proyekDasar,
        { nama: "Harga", tipe: "cost", bobot: 0.4 },
        { id: "k1" },
      ),
      { nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      { id: "k2" },
    );

    const hasil = ubahKriteriaDiProyek(awal, "k1", {
      nama: "  Biaya  ",
      tipe: "benefit",
      bobot: 0.5,
    });

    expect(hasil.kriteria.map((k) => k.id)).toEqual(["k1", "k2"]);
    expect(hasil.kriteria[0]).toEqual({
      id: "k1",
      nama: "Biaya",
      tipe: "benefit",
      bobot: 0.5,
    });
    expect(awal.kriteria[0].nama).toBe("Harga");
  });

  it("menolak perubahan yang membuat nama duplikat atau bobot tidak valid", () => {
    const awal = tambahKriteriaKeProyek(
      tambahKriteriaKeProyek(
        proyekDasar,
        { nama: "Harga", tipe: "cost", bobot: 0.4 },
        { id: "k1" },
      ),
      { nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      { id: "k2" },
    );
    expect(() =>
      ubahKriteriaDiProyek(awal, "k1", { nama: "kualitas", tipe: "cost", bobot: 1 }),
    ).toThrow();
    expect(() =>
      ubahKriteriaDiProyek(awal, "k1", { nama: "Harga", tipe: "cost", bobot: -1 }),
    ).toThrow();
    expect(() =>
      ubahKriteriaDiProyek(awal, "tidak-ada", {
        nama: "Baru",
        tipe: "cost",
        bobot: 1,
      }),
    ).toThrow();
  });

  it("menghapus kriteria beserta nilainya pada semua supplier tanpa mengubah proyek asal", () => {
    const proyek: Proyek = {
      ...proyekDasar,
      kriteria: [
        { id: "k1", nama: "Harga", tipe: "cost", bobot: 0.4 },
        { id: "k2", nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      ],
      alternatif: [
        { id: "s1", nama: "Satu", nilai: { k1: 10, k2: 20 } },
        { id: "s2", nama: "Dua", nilai: { k2: 30 } },
      ],
    };

    const hasil = hapusKriteriaDariProyek(proyek, "k1");

    expect(hasil.kriteria.map((k) => k.id)).toEqual(["k2"]);
    expect(hasil.alternatif).toEqual([
      { id: "s1", nama: "Satu", nilai: { k2: 20 } },
      { id: "s2", nama: "Dua", nilai: { k2: 30 } },
    ]);
    expect(proyek.alternatif[0].nilai).toEqual({ k1: 10, k2: 20 });
  });

  it("tidak mengubah proyek bila kriteria yang dihapus tidak ada", () => {
    expect(hapusKriteriaDariProyek(proyekDasar, "tidak-ada")).toEqual(proyekDasar);
  });
});
