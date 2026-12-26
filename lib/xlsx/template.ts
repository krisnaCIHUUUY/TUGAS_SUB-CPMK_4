import * as XLSX from "xlsx";
import type { WorkBook } from "xlsx";
import type { GridXlsx } from "./types";

export const NAMA_FILE_TEMPLATE = "template-impor-spk-topsis.xlsx";
export const NAMA_SHEET_TEMPLATE = "Template";

export function buatAoaTemplate(): GridXlsx {
  return [
    ["Alternatif", "Harga", "Kualitas", "Pengiriman"],
    ["Tipe", "cost", "benefit", "benefit"],
    ["Bobot", 0.4, 0.35, 0.25],
    ["PT Kosmetika Jaya", 120000, 4, 5],
    ["CV Cantik Alami", 95000, 5, 3],
  ];
}

export function buatWorkbookTemplate(): WorkBook {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet(buatAoaTemplate());
  XLSX.utils.book_append_sheet(workbook, sheet, NAMA_SHEET_TEMPLATE);
  return workbook;
}

export function unduhTemplateXlsx(namaFile: string = NAMA_FILE_TEMPLATE): void {
  XLSX.writeFile(buatWorkbookTemplate(), namaFile);
}
