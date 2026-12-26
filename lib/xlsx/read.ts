import * as XLSX from "xlsx";
import type { GridXlsx } from "./types";

export type HasilBacaXlsx =
  | { ok: true; grid: GridXlsx }
  | { ok: false; pesan: string };

export function apakahNamaFileXlsx(namaFile: string): boolean {
  const nama = namaFile.trim().toLowerCase();
  return nama.endsWith(".xlsx") && nama.length > ".xlsx".length;
}

export function bacaFileXlsx(
  namaFile: string,
  data: ArrayBuffer | Uint8Array,
): HasilBacaXlsx {
  if (!apakahNamaFileXlsx(namaFile)) {
    return { ok: false, pesan: "File harus berformat .xlsx." };
  }

  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (bytes.byteLength === 0) {
    return {
      ok: false,
      pesan: "File kosong atau rusak dan tidak dapat dibaca.",
    };
  }

  // OOXML selalu berupa arsip ZIP; tanpa cek ini SheetJS menerima teks acak sebagai sheet.
  const tandaZip =
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07);
  if (!tandaZip) {
    return {
      ok: false,
      pesan: "File rusak atau bukan workbook .xlsx yang valid.",
    };
  }

  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(bytes, { type: "array" });
  } catch {
    return {
      ok: false,
      pesan: "File rusak atau bukan workbook .xlsx yang valid.",
    };
  }

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    return {
      ok: false,
      pesan: "File tidak memiliki sheet. Minimal satu sheet diperlukan.",
    };
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) {
    return {
      ok: false,
      pesan: "Sheet pertama tidak dapat dibaca.",
    };
  }

  const ref = sheet["!ref"];
  if (!ref) return { ok: true, grid: [] };

  try {
    const rentang = XLSX.utils.decode_range(ref);
    const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: true,
      defval: null,
      blankrows: true,
      range: {
        s: { r: 0, c: 0 },
        e: { r: rentang.e.r, c: rentang.e.c },
      },
    });
    return { ok: true, grid };
  } catch {
    return {
      ok: false,
      pesan: "Isi sheet pertama tidak dapat dibaca.",
    };
  }
}

export const EKSTENSI_XLSX = ".xlsx";
