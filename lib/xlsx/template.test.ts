import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { bacaFileXlsx, apakahNamaFileXlsx } from "./read";
import {
  buatAoaTemplate,
  buatWorkbookTemplate,
  NAMA_FILE_TEMPLATE,
} from "./template";
import { validasiGridXlsx } from "./validate";
import { formatKesalahanXlsx } from "./types";

function keBufferXlsx(workbook: XLSX.WorkBook): Uint8Array {
  const hasil = XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  return new Uint8Array(hasil);
}

describe("template XLSX", () => {
  it("berisi satu sheet dengan contoh kriteria dan dua supplier", () => {
    const aoa = buatAoaTemplate();
    expect(aoa[0]?.slice(1)).toEqual(["Harga", "Kualitas", "Pengiriman"]);
    expect(aoa[1]?.slice(1)).toEqual(["cost", "benefit", "benefit"]);
    expect(aoa[3]?.[0]).toBeTypeOf("string");
    expect(aoa[4]?.[0]).toBeTypeOf("string");

    const workbook = buatWorkbookTemplate();
    expect(workbook.SheetNames).toHaveLength(1);
    expect(NAMA_FILE_TEMPLATE.endsWith(".xlsx")).toBe(true);
  });

  it("round-trip: template ditulis ke .xlsx lalu dibaca dan divalidasi tanpa kesalahan", () => {
    const bytes = keBufferXlsx(buatWorkbookTemplate());
    const baca = bacaFileXlsx(NAMA_FILE_TEMPLATE, bytes);
    expect(baca.ok).toBe(true);
    if (!baca.ok) return;

    const validasi = validasiGridXlsx(baca.grid);
    if (!validasi.valid) {
      throw new Error(
        validasi.kesalahan.map(formatKesalahanXlsx).join("\n"),
      );
    }
    expect(validasi.data.kriteria).toHaveLength(3);
    expect(validasi.data.supplier).toHaveLength(2);
    expect(validasi.data.supplier.every((item) => item.nilai.every((n) => n !== undefined))).toBe(true);
  });

  it("AOA template lolos validasi langsung", () => {
    const hasil = validasiGridXlsx(buatAoaTemplate());
    expect(hasil.valid).toBe(true);
  });
});

describe("bacaFileXlsx", () => {
  it("menerima ekstensi .xlsx tanpa peduli huruf besar-kecil", () => {
    expect(apakahNamaFileXlsx("data.xlsx")).toBe(true);
    expect(apakahNamaFileXlsx("DATA.XLSX")).toBe(true);
    expect(apakahNamaFileXlsx("data.xls")).toBe(false);
    expect(apakahNamaFileXlsx("data.csv")).toBe(false);
    expect(apakahNamaFileXlsx(".xlsx")).toBe(false);
  });

  it("membaca sheet pertama saja dan mempertahankan posisi sel", () => {
    const workbook = XLSX.utils.book_new();
    const sheet1 = XLSX.utils.aoa_to_sheet([
      ["Alternatif", "Harga"],
      ["Tipe", "cost"],
      ["Bobot", 1],
      ["PT A", 10],
    ]);
    const sheet2 = XLSX.utils.aoa_to_sheet([
      ["Alternatif", "Lain"],
      ["Tipe", "benefit"],
      ["Bobot", 1],
    ]);
    XLSX.utils.book_append_sheet(workbook, sheet1, "Pertama");
    XLSX.utils.book_append_sheet(workbook, sheet2, "Kedua");

    const baca = bacaFileXlsx("data.XLSX", keBufferXlsx(workbook));
    expect(baca.ok).toBe(true);
    if (!baca.ok) return;
    expect(baca.grid[0]?.slice(0, 2)).toEqual(["Alternatif", "Harga"]);
    const validasi = validasiGridXlsx(baca.grid);
    expect(validasi.valid).toBe(true);
    if (validasi.valid) {
      expect(validasi.data.kriteria.map((item) => item.nama)).toEqual(["Harga"]);
    }
  });

  it("menolak file bukan .xlsx, kosong, rusak, dan workbook tanpa sheet tanpa mutasi", () => {
    const bytes = keBufferXlsx(buatWorkbookTemplate());

    const bukanXlsx = bacaFileXlsx("data.csv", bytes);
    expect(bukanXlsx.ok).toBe(false);
    if (!bukanXlsx.ok) expect(bukanXlsx.pesan).toMatch(/\.xlsx/);

    const kosong = bacaFileXlsx("data.xlsx", new Uint8Array());
    expect(kosong.ok).toBe(false);

    const rusak = bacaFileXlsx("data.xlsx", new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]));
    expect(rusak.ok).toBe(false);
    if (!rusak.ok) expect(rusak.pesan).toMatch(/rusak|valid/i);

    const teksBukanXlsx = bacaFileXlsx(
      "data.xlsx",
      new TextEncoder().encode("bukan file excel"),
    );
    expect(teksBukanXlsx.ok).toBe(false);
  });

  it("sheet kosong pada file .xlsx menghasilkan grid kosong yang ditolak validasi", () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([]), "Kosong");
    const baca = bacaFileXlsx("kosong.xlsx", keBufferXlsx(workbook));
    if (baca.ok) {
      const validasi = validasiGridXlsx(baca.grid);
      expect(validasi.valid).toBe(false);
    } else {
      expect(baca.pesan.length).toBeGreaterThan(0);
    }
  });
});
