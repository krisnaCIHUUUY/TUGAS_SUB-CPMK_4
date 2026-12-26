import { describe, expect, it } from "vitest";
import { formatEmpatDesimal } from "./angka";

describe("formatEmpatDesimal", () => {
  it("menampilkan angka dengan empat desimal dan titik desimal", () => {
    expect(formatEmpatDesimal(0)).toBe("0.0000");
    expect(formatEmpatDesimal(1)).toBe("1.0000");
    expect(formatEmpatDesimal(0.56649)).toBe("0.5665");
    expect(formatEmpatDesimal(0.12344)).toBe("0.1234");
  });

  it("tidak memakai pemisah ribuan", () => {
    expect(formatEmpatDesimal(120000)).toBe("120000.0000");
    expect(formatEmpatDesimal(1234567.89012)).toBe("1234567.8901");
  });

  it("membulatkan ke bawah menjadi nol tanpa tanda minus negatif nol", () => {
    expect(formatEmpatDesimal(0.00004)).toBe("0.0000");
    expect(formatEmpatDesimal(-0)).toBe("0.0000");
    expect(formatEmpatDesimal(-0.00004)).toBe("0.0000");
  });

  it("mempertahankan tanda negatif untuk angka yang terlihat", () => {
    expect(formatEmpatDesimal(-1.23456)).toBe("-1.2346");
  });

  it("mengembalikan tanda hubung untuk nilai tidak hingga", () => {
    expect(formatEmpatDesimal(Number.NaN)).toBe("-");
    expect(formatEmpatDesimal(Number.POSITIVE_INFINITY)).toBe("-");
  });
});
