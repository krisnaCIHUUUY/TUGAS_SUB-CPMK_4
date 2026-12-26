import { describe, expect, it } from "vitest";
import {
  apakahEmailPemilik,
  normalisasiEmail,
  PESAN_AKUN_BUKAN_PEMILIK,
} from "./owner";

describe("normalisasiEmail", () => {
  it("menghapus spasi dan mengubah ke huruf kecil", () => {
    expect(normalisasiEmail("  Pemilik@Example.COM  ")).toBe("pemilik@example.com");
  });

  it("mengembalikan string kosong untuk null/undefined", () => {
    expect(normalisasiEmail(null)).toBe("");
    expect(normalisasiEmail(undefined)).toBe("");
  });
});

describe("apakahEmailPemilik", () => {
  it("cocok tanpa peduli huruf besar-kecil dan spasi", () => {
    expect(apakahEmailPemilik("Pemilik@Example.com", "pemilik@example.com")).toBe(true);
    expect(apakahEmailPemilik("  pemilik@example.com ", "PEMILIK@EXAMPLE.COM")).toBe(true);
  });

  it("menolak email yang berbeda", () => {
    expect(apakahEmailPemilik("lain@example.com", "pemilik@example.com")).toBe(false);
  });

  it("menolak domain yang mirip", () => {
    expect(apakahEmailPemilik("pemilik@example.co", "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik("pemilik@sub.example.com", "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik("pemilik@example.com.evil.test", "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik("pemilik@example.com", "pemilik@example.com.id")).toBe(false);
  });

  it("menolak bila salah satu email kosong, null, atau undefined", () => {
    expect(apakahEmailPemilik(null, "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik(undefined, "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik("", "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik("   ", "pemilik@example.com")).toBe(false);
    expect(apakahEmailPemilik("pemilik@example.com", null)).toBe(false);
    expect(apakahEmailPemilik("pemilik@example.com", undefined)).toBe(false);
    expect(apakahEmailPemilik("pemilik@example.com", "")).toBe(false);
    expect(apakahEmailPemilik("pemilik@example.com", "   ")).toBe(false);
    expect(apakahEmailPemilik(null, null)).toBe(false);
    expect(apakahEmailPemilik("", "")).toBe(false);
  });

  it("menyediakan pesan penolakan berbahasa Indonesia", () => {
    expect(PESAN_AKUN_BUKAN_PEMILIK).toMatch(/bukan akun pemilik/i);
    expect(PESAN_AKUN_BUKAN_PEMILIK).toMatch(/dikeluarkan/i);
  });
});
