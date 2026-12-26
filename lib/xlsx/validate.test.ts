import { describe, expect, it } from "vitest";
import { alamatSel, namaKolom, validasiGridXlsx } from "./validate";
import { formatKesalahanXlsx, type GridXlsx } from "./types";

function gridDasar(): GridXlsx {
  return [
    ["Alternatif", "Harga", "Kualitas"],
    ["Tipe", "cost", "benefit"],
    ["Bobot", 0.4, 0.6],
    ["PT A", 120, 4],
    ["PT B", "95.5", 5],
  ];
}

function pesanGalat(grid: GridXlsx): string[] {
  const hasil = validasiGridXlsx(grid);
  if (hasil.valid) return [];
  return hasil.kesalahan.map(formatKesalahanXlsx);
}

describe("alamatSel", () => {
  it("menghasilkan referensi kolom dan baris Excel", () => {
    expect(namaKolom(0)).toBe("A");
    expect(namaKolom(1)).toBe("B");
    expect(namaKolom(25)).toBe("Z");
    expect(namaKolom(26)).toBe("AA");
    expect(alamatSel(2, 1)).toBe("C2");
  });
});

describe("validasiGridXlsx", () => {
  it("menerima grid valid dengan tipe, bobot, angka, dan teks angka", () => {
    const hasil = validasiGridXlsx(gridDasar());
    expect(hasil.valid).toBe(true);
    if (!hasil.valid) return;
    expect(hasil.data.kriteria).toEqual([
      { nama: "Harga", tipe: "cost", bobot: 0.4, kolom: 1 },
      { nama: "Kualitas", tipe: "benefit", bobot: 0.6, kolom: 2 },
    ]);
    expect(hasil.data.supplier).toEqual([
      { nama: "PT A", baris: 3, nilai: [120, 4] },
      { nama: "PT B", baris: 4, nilai: [95.5, 5] },
    ]);
  });

  it("mengabaikan kolom A baris 1-3 dan baris supplier kosong di akhir", () => {
    const grid = gridDasar();
    grid[0][0] = "Abaikan";
    grid[1][0] = 12345;
    grid[2][0] = true;
    grid.push([null, null, null]);
    grid.push([]);
    const hasil = validasiGridXlsx(grid);
    expect(hasil.valid).toBe(true);
    if (hasil.valid) expect(hasil.data.supplier).toHaveLength(2);
  });

  it("mengizinkan sel nilai kosong sebagai belum diisi", () => {
    const grid = gridDasar();
    grid[3][1] = null;
    grid[3][2] = "   ";
    grid[4][2] = undefined;
    const hasil = validasiGridXlsx(grid);
    expect(hasil.valid).toBe(true);
    if (!hasil.valid) return;
    expect(hasil.data.supplier[0].nilai).toEqual([undefined, undefined]);
    expect(hasil.data.supplier[1].nilai).toEqual([95.5, undefined]);
  });

  it("menolak sheet kosong dan file tanpa kriteria", () => {
    const pesanB1 =
      "B1: nama kriteria wajib diisi. Sheet pertama harus memiliki minimal satu kriteria mulai kolom B baris 1";
    expect(pesanGalat([])).toEqual([pesanB1]);
    expect(pesanGalat([[null, null], []])).toEqual([pesanB1]);
    const tanpaKriteria: GridXlsx = [
      ["Alternatif", null],
      ["Tipe", null],
      ["Bobot", null],
    ];
    expect(pesanGalat(tanpaKriteria)).toEqual([pesanB1]);
  });

  it("melaporkan kesalahan tipe, bobot, dan nama kriteria per sel", () => {
    const grid = gridDasar();
    grid[1][2] = "mahal";
    grid[2][1] = 0;
    grid[2][2] = "0x10";
    expect(pesanGalat(grid)).toEqual([
      "C2: tipe harus benefit atau cost",
      "B3: bobot harus berupa angka lebih dari 0",
      "C3: bobot harus berupa angka lebih dari 0",
    ]);
  });

  it("menolak bobot kosong, negatif, NaN, dan teks", () => {
    for (const nilai of [null, "", -1, "abc", Number.NaN, Number.POSITIVE_INFINITY, true]) {
      const grid = gridDasar();
      grid[2][1] = nilai;
      const pesan = pesanGalat(grid);
      expect(pesan.some((item) => item.startsWith("B3: bobot"))).toBe(true);
    }
  });

  it("menolak nama kriteria kosong, bukan teks, dan ganda case-insensitive setelah trim", () => {
    const grid = gridDasar();
    grid[0][2] = "  harga ";
    const pesan = pesanGalat(grid);
    expect(pesan).toContain("C1: nama kriteria sudah digunakan");

    const kosong = gridDasar();
    kosong[0][2] = "   ";
    const pesanKosong = pesanGalat(kosong);
    expect(pesanKosong).toContain(
      "C2: data di luar area kriteria yang didefinisikan header",
    );

    const angka = gridDasar();
    angka[0][2] = 42;
    expect(pesanGalat(angka)).toContain("C1: nama kriteria harus berupa teks");

    const celah = gridDasar();
    celah[0] = ["Alternatif", "Harga", null, "Kualitas"];
    celah[1] = ["Tipe", "cost", "cost", "benefit"];
    celah[2] = ["Bobot", 0.4, 0.3, 0.3];
    celah[3] = ["PT A", 120, 1, 4];
    celah[4] = ["PT B", 95, 2, 5];
    expect(pesanGalat(celah)).toContain("C1: nama kriteria wajib diisi");
  });

  it("menolak nama supplier kosong, bukan teks, dan ganda case-insensitive setelah trim", () => {
    const ganda = gridDasar();
    ganda[4][0] = " pt a ";
    expect(pesanGalat(ganda)).toContain("A5: nama supplier sudah digunakan");

    const kosong = gridDasar();
    kosong[4][0] = "   ";
    expect(pesanGalat(kosong)).toContain("A5: nama supplier wajib diisi");

    const angka = gridDasar();
    angka[4][0] = 99;
    expect(pesanGalat(angka)).toContain("A5: nama supplier harus berupa teks");

    const barisKosongDiTengah = gridDasar();
    barisKosongDiTengah.splice(3, 0, [null, null, null]);
    expect(pesanGalat(barisKosongDiTengah)).toContain("A4: nama supplier wajib diisi");
  });

  it("menolak nilai negatif, teks, dan notasi non-desimal dengan referensi sel", () => {
    const grid = gridDasar();
    grid[3][1] = -5;
    grid[3][2] = "baik";
    grid[4][1] = "0x10";
    grid[4][2] = "1,5";
    expect(pesanGalat(grid)).toEqual([
      "B4: nilai harus berupa angka 0 atau lebih",
      "C4: nilai harus berupa angka 0 atau lebih",
      "B5: nilai harus berupa angka 0 atau lebih",
      "C5: nilai harus berupa angka 0 atau lebih",
    ]);
  });

  it("menerima angka nol dan teks angka ber-spasi sebagai nilai", () => {
    const grid = gridDasar();
    grid[3][1] = 0;
    grid[3][2] = " 4.25 ";
    const hasil = validasiGridXlsx(grid);
    expect(hasil.valid).toBe(true);
    if (hasil.valid) {
      expect(hasil.data.supplier[0].nilai).toEqual([0, 4.25]);
    }
  });

  it("menolak data di luar area kriteria yang didefinisikan header", () => {
    const ekstraKolom: GridXlsx = [
      ["Alternatif", "Harga"],
      ["Tipe", "cost", "benefit"],
      ["Bobot", 1, 0.5],
      ["PT A", 10, 4],
    ];
    const pesan = pesanGalat(ekstraKolom);
    expect(pesan).toContain(
      "C2: data di luar area kriteria yang didefinisikan header",
    );

    const selNyasar: GridXlsx = [
      ["Alternatif", "Harga"],
      ["Tipe", "cost"],
      ["Bobot", 1],
      ["PT A", 10],
      ["PT B", 20, null, "catatan"],
    ];
    expect(pesanGalat(selNyasar)).toEqual([
      "D5: data di luar area kriteria yang didefinisikan header",
    ]);
  });

  it("menolak data pada kolom tanpa header walau nama kolom berada di tengah area", () => {
    const grid: GridXlsx = [
      ["Alternatif", "Harga", null, "Kualitas"],
      ["Tipe", "cost", "cost", "benefit"],
      ["Bobot", 0.3, 0.3, 0.4],
      ["PT A", 10, 5, 4],
    ];
    expect(pesanGalat(grid)).toEqual(["C1: nama kriteria wajib diisi"]);

    const kolomEkstra: GridXlsx = [
      ["Alternatif", "Harga"],
      ["Tipe", "cost", "cost"],
      ["Bobot", 1, 0.5],
      ["PT A", 10, 5],
    ];
    expect(pesanGalat(kolomEkstra)).toContain(
      "C2: data di luar area kriteria yang didefinisikan header",
    );
  });
});
