import { describe, expect, it } from "vitest";
import {
  hitungKelengkapanSupplier,
  labelKelengkapan,
  periksaPrasyaratPerhitungan,
} from "./kelengkapan";
import { tambahKriteriaKeProyek } from "./kriteria";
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
    { id: "s1", nama: "PT A", nilai: { k1: 10, k2: 0 } },
    { id: "s2", nama: "PT B", nilai: { k1: 20 } },
  ],
  dibuatPada: "2026-01-01T00:00:00.000Z",
  diperbaruiPada: "2026-01-01T00:00:00.000Z",
};

describe("hitungKelengkapanSupplier", () => {
  it("menandai lengkap bila semua kriteria punya nilai valid, termasuk nol", () => {
    const status = hitungKelengkapanSupplier(proyekDasar.alternatif[0], proyekDasar.kriteria);
    expect(status).toEqual({ lengkap: true, jumlahBelumDiisi: 0, totalKriteria: 2 });
    expect(labelKelengkapan(status)).toBe("Lengkap");
  });

  it("menghitung sel yang kuncinya tidak ada sebagai belum diisi", () => {
    const status = hitungKelengkapanSupplier(proyekDasar.alternatif[1], proyekDasar.kriteria);
    expect(status).toEqual({ lengkap: false, jumlahBelumDiisi: 1, totalKriteria: 2 });
    expect(labelKelengkapan(status)).toBe("Belum lengkap (1 sel)");
  });

  it("menganggap kriteria baru membuat supplier lama belum lengkap", () => {
    const denganKriteriaBaru = tambahKriteriaKeProyek(
      { ...proyekDasar, alternatif: [proyekDasar.alternatif[0]] },
      { nama: "Pengiriman", tipe: "benefit", bobot: 0.2 },
      { id: "k3" },
    );
    const status = hitungKelengkapanSupplier(
      denganKriteriaBaru.alternatif[0],
      denganKriteriaBaru.kriteria,
    );
    expect(status.lengkap).toBe(false);
    expect(status.jumlahBelumDiisi).toBe(1);
  });

  it("menganggap kunci dengan nilai tidak valid sebagai belum terisi lengkap", () => {
    const status = hitungKelengkapanSupplier(
      { id: "s1", nama: "PT A", nilai: { k1: 10, k2: -1 } },
      proyekDasar.kriteria,
    );
    expect(status.lengkap).toBe(false);
    expect(status.jumlahBelumDiisi).toBe(1);
  });
});

describe("periksaPrasyaratPerhitungan", () => {
  it("melaporkan kekurangan kriteria dan supplier secara terpisah", () => {
    const hasil = periksaPrasyaratPerhitungan({
      ...proyekDasar,
      kriteria: [],
      alternatif: [],
    });
    expect(hasil.siap).toBe(false);
    expect(hasil.kekurangan.map((item) => item.jenis)).toEqual(["kriteria", "supplier"]);
    expect(hasil.kekurangan[0].tujuanTab).toBe("kriteria");
    expect(hasil.kekurangan[1].tujuanTab).toBe("alternatif");
  });

  it("melaporkan sel belum diisi beserta jumlah supplier terdampak", () => {
    const hasil = periksaPrasyaratPerhitungan(proyekDasar);
    expect(hasil.siap).toBe(false);
    expect(hasil.jumlahSelKosong).toBe(1);
    expect(hasil.jumlahSupplierTidakLengkap).toBe(1);
    expect(hasil.kekurangan).toHaveLength(1);
    expect(hasil.kekurangan[0].jenis).toBe("nilai");
    expect(hasil.kekurangan[0].judul).toContain("1 sel");
    expect(hasil.kekurangan[0].tujuanTab).toBe("alternatif");
  });

  it("menyatakan siap bila kriteria, supplier, dan semua nilai lengkap", () => {
    const lengkap: Proyek = {
      ...proyekDasar,
      alternatif: [
        { id: "s1", nama: "PT A", nilai: { k1: 10, k2: 0 } },
        { id: "s2", nama: "PT B", nilai: { k1: 20, k2: 4 } },
      ],
    };
    const hasil = periksaPrasyaratPerhitungan(lengkap);
    expect(hasil.siap).toBe(true);
    expect(hasil.kekurangan).toEqual([]);
  });
});
