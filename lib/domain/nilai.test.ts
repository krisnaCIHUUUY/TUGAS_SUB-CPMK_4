import { describe, expect, it } from "vitest";
import {
  apakahNilaiValid,
  aturNilaiSupplier,
  bacaNilai,
  pindahSel,
} from "./nilai";
import type { Proyek } from "./proyek";

const proyekDasar: Proyek = {
  id: "p1",
  nama: "Proyek",
  deskripsi: "",
  kriteria: [
    { id: "k1", nama: "Harga", tipe: "cost", bobot: 0.4 },
    { id: "k2", nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
  ],
  alternatif: [
    { id: "s1", nama: "PT A", nilai: { k1: 10 } },
    { id: "s2", nama: "PT B", nilai: { k1: 20, k2: 5 } },
  ],
  dibuatPada: "2026-01-01T00:00:00.000Z",
  diperbaruiPada: "2026-01-01T00:00:00.000Z",
};

describe("apakahNilaiValid", () => {
  it("menerima angka finite termasuk nol", () => {
    expect(apakahNilaiValid(0)).toBe(true);
    expect(apakahNilaiValid(12.5)).toBe(true);
  });

  it("menolak negatif, NaN, Infinity, dan bukan angka", () => {
    for (const nilai of [-0.1, Number.NaN, Number.POSITIVE_INFINITY, -1, "5", null]) {
      expect(apakahNilaiValid(nilai)).toBe(false);
    }
  });
});

describe("bacaNilai", () => {
  it("menganggap teks kosong atau spasi sebagai sel kosong", () => {
    expect(bacaNilai("")).toEqual({ status: "kosong" });
    expect(bacaNilai("   ")).toEqual({ status: "kosong" });
  });

  it("menerima angka nol dan desimal", () => {
    expect(bacaNilai("0")).toEqual({ status: "valid", nilai: 0 });
    expect(bacaNilai(" 12.5 ")).toEqual({ status: "valid", nilai: 12.5 });
    expect(bacaNilai("1e3")).toEqual({ status: "valid", nilai: 1000 });
  });

  it("menolak teks, negatif, non-finite, dan notasi non-desimal", () => {
    for (const teks of ["abc", "-1", "-0.001", "1,5", "0x10", "Infinity", "NaN", "1e999"]) {
      const hasil = bacaNilai(teks);
      expect(hasil.status).toBe("tidakValid");
      if (hasil.status === "tidakValid") expect(hasil.pesan).toBeTruthy();
    }
  });
});

describe("aturNilaiSupplier", () => {
  it("mengisi nilai baru tanpa mengubah supplier atau kriteria lain", () => {
    const baru = aturNilaiSupplier(proyekDasar, "s1", "k2", 7);
    expect(baru.alternatif[0].nilai).toEqual({ k1: 10, k2: 7 });
    expect(baru.alternatif[1]).toEqual(proyekDasar.alternatif[1]);
    expect(proyekDasar.alternatif[0].nilai).toEqual({ k1: 10 });
  });

  it("menghapus kunci saat nilai diisi undefined atau sel dikosongkan", () => {
    const baru = aturNilaiSupplier(proyekDasar, "s2", "k2", undefined);
    expect(baru.alternatif[1].nilai).toEqual({ k1: 20 });
    expect(Object.prototype.hasOwnProperty.call(baru.alternatif[1].nilai, "k2")).toBe(false);
  });

  it("menolak nilai negatif atau non-finite", () => {
    expect(() => aturNilaiSupplier(proyekDasar, "s1", "k2", -1)).toThrow(/angka/i);
    expect(() => aturNilaiSupplier(proyekDasar, "s1", "k2", Number.NaN)).toThrow(/angka/i);
  });

  it("menolak supplier atau kriteria yang tidak dikenal", () => {
    expect(() => aturNilaiSupplier(proyekDasar, "baru", "k1", 1)).toThrow(/Supplier/i);
    expect(() => aturNilaiSupplier(proyekDasar, "s1", "baru", 1)).toThrow(/Kriteria/i);
  });

  it("mengembalikan proyek yang sama bila nilai tidak berubah", () => {
    expect(aturNilaiSupplier(proyekDasar, "s1", "k1", 10)).toBe(proyekDasar);
    expect(aturNilaiSupplier(proyekDasar, "s1", "k2", undefined)).toBe(proyekDasar);
  });
});

describe("pindahSel", () => {
  it("bergerak sesuai arah dan berhenti di tepi", () => {
    expect(pindahSel({ baris: 0, kolom: 0 }, "kanan", 2, 2)).toEqual({ baris: 0, kolom: 1 });
    expect(pindahSel({ baris: 0, kolom: 1 }, "kanan", 2, 2)).toEqual({ baris: 0, kolom: 1 });
    expect(pindahSel({ baris: 0, kolom: 0 }, "kiri", 2, 2)).toEqual({ baris: 0, kolom: 0 });
    expect(pindahSel({ baris: 0, kolom: 0 }, "bawah", 2, 2)).toEqual({ baris: 1, kolom: 0 });
    expect(pindahSel({ baris: 1, kolom: 1 }, "bawah", 2, 2)).toEqual({ baris: 1, kolom: 1 });
    expect(pindahSel({ baris: 1, kolom: 1 }, "atas", 2, 2)).toEqual({ baris: 0, kolom: 1 });
    expect(pindahSel({ baris: 0, kolom: 1 }, "atas", 2, 2)).toEqual({ baris: 0, kolom: 1 });
  });
});
