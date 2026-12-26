import { describe, expect, it } from "vitest";
import { hitungRingkasanBobot } from "./bobot";

describe("hitungRingkasanBobot", () => {
  it("menghitung total dan bobot relatif saat total 1 tanpa peringatan", () => {
    const hasil = hitungRingkasanBobot([
      { id: "k1", nama: "Harga", bobot: 0.4 },
      { id: "k2", nama: "Kualitas", bobot: 0.6 },
    ]);

    expect(hasil.valid).toBe(true);
    expect(hasil.total).toBeCloseTo(1, 12);
    expect(hasil.peringatanTotal).toBeNull();
    expect(hasil.pesanGalat).toBeNull();
    expect(hasil.baris[0].bobotRelatif).toBeCloseTo(0.4, 12);
    expect(hasil.baris[1].bobotRelatif).toBeCloseTo(0.6, 12);
    expect(hasil.baris.every((item) => item.valid)).toBe(true);
  });

  it("tetap menormalkan dan memberi peringatan saat total berbeda dari 1", () => {
    const hasil = hitungRingkasanBobot([
      { id: "k1", nama: "A", bobot: 2 },
      { id: "k2", nama: "B", bobot: 3 },
    ]);

    expect(hasil.valid).toBe(true);
    expect(hasil.total).toBe(5);
    expect(hasil.baris.map((item) => item.bobotRelatif)).toEqual([0.4, 0.6]);
    expect(hasil.peringatanTotal).toBeTruthy();
    expect(hasil.peringatanTotal).toContain("5.0000");
    expect(hasil.peringatanTotal).toContain("wⱼ = bⱼ / B");
  });

  it("memakai toleransi 0.0001 untuk peringatan total", () => {
    const dalamToleransi = hitungRingkasanBobot([
      { id: "k1", nama: "A", bobot: 1.00005 },
    ]);
    expect(dalamToleransi.peringatanTotal).toBeNull();

    const luarToleransi = hitungRingkasanBobot([
      { id: "k1", nama: "A", bobot: 1.0002 },
    ]);
    expect(luarToleransi.peringatanTotal).toBeTruthy();
    expect(luarToleransi.valid).toBe(true);
  });

  it.each([0, -0.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "menandai tidak valid dan tidak menormalkan saat ada bobot %s",
    (bobot) => {
      const hasil = hitungRingkasanBobot([
        { id: "k1", nama: "A", bobot: 1 },
        { id: "k2", nama: "B", bobot },
      ]);

      expect(hasil.valid).toBe(false);
      expect(hasil.total).toBeNull();
      expect(hasil.peringatanTotal).toBeNull();
      expect(hasil.pesanGalat).toBeTruthy();
      expect(hasil.baris.map((item) => item.bobotRelatif)).toEqual([null, null]);
      expect(hasil.baris[0].valid).toBe(true);
      expect(hasil.baris[1].valid).toBe(false);
    },
  );

  it("menangani daftar kosong tanpa peringatan", () => {
    const hasil = hitungRingkasanBobot([]);
    expect(hasil.valid).toBe(true);
    expect(hasil.total).toBe(0);
    expect(hasil.baris).toEqual([]);
    expect(hasil.peringatanTotal).toBeNull();
    expect(hasil.pesanGalat).toBeNull();
  });
});
