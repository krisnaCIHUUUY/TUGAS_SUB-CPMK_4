import { describe, expect, it } from "vitest";
import { buatProyekBaru, validasiProyek } from "./proyek";

describe("validasiProyek", () => {
  it("mewajibkan nama proyek setelah trim", () => {
    const hasil = validasiProyek({ nama: "   ", deskripsi: "Deskripsi" });
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.nama).toBeTruthy();
  });

  it("menerima nama wajib dan deskripsi opsional", () => {
    expect(validasiProyek({ nama: "Seleksi Q1" }).valid).toBe(true);
    expect(validasiProyek({ nama: "Seleksi Q1", deskripsi: "" }).valid).toBe(true);
  });
});

describe("buatProyekBaru", () => {
  it("membuat proyek kosong dengan nama/deskripsi ter-trim dan waktu ISO", () => {
    const proyek = buatProyekBaru(
      { nama: "  Seleksi Supplier  ", deskripsi: "  Kosmetik  " },
      { id: "prj-1", sekarang: new Date("2026-01-02T03:04:05.000Z") },
    );

    expect(proyek).toEqual({
      id: "prj-1",
      nama: "Seleksi Supplier",
      deskripsi: "Kosmetik",
      kriteria: [],
      alternatif: [],
      dibuatPada: "2026-01-02T03:04:05.000Z",
      diperbaruiPada: "2026-01-02T03:04:05.000Z",
    });
  });

  it("mengosongkan deskripsi yang tidak diberikan", () => {
    const proyek = buatProyekBaru(
      { nama: "Proyek A" },
      { id: "prj-2", sekarang: new Date("2026-01-02T03:04:05.000Z") },
    );
    expect(proyek.deskripsi).toBe("");
  });

  it("menolak nama kosong", () => {
    expect(() =>
      buatProyekBaru({ nama: "  " }, { id: "prj-3" }),
    ).toThrow();
  });
});
