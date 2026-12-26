import { describe, expect, it } from "vitest";
import type { Proyek } from "./proyek";
import { kunciSelNilai } from "./nilai";
import {
  apakahSamaProyek,
  buatStateSalinanKerja,
  hitungNilaiTidakValid,
  periksaKelayakanSimpan,
  reducerSalinanKerja,
} from "./working-copy";

function proyekAwal(): Proyek {
  return {
    id: "p1",
    nama: "Seleksi Supplier",
    deskripsi: "Kosmetik",
    kriteria: [{ id: "k1", nama: "Harga", tipe: "cost", bobot: 0.4 }],
    alternatif: [
      { id: "s1", nama: "Supplier A", nilai: { k1: 120 } },
      { id: "s2", nama: "Supplier B", nilai: { k1: 150 } },
    ],
    dibuatPada: "2026-01-01T00:00:00.000Z",
    diperbaruiPada: "2026-01-01T00:00:00.000Z",
  };
}

describe("apakahSamaProyek", () => {
  it("menganggap proyek sama walau urutan kunci nilai berbeda", () => {
    const a = proyekAwal();
    const b: Proyek = {
      ...a,
      alternatif: a.alternatif.map((item) => ({
        ...item,
        nilai: Object.fromEntries(Object.entries(item.nilai).reverse()),
      })),
    };
    expect(apakahSamaProyek(a, b)).toBe(true);
  });

  it("mendeteksi perbedaan kriteria, nilai supplier, dan waktu", () => {
    const a = proyekAwal();
    expect(
      apakahSamaProyek(a, {
        ...a,
        kriteria: [{ ...a.kriteria[0], bobot: 0.5 }],
      }),
    ).toBe(false);
    expect(
      apakahSamaProyek(a, {
        ...a,
        alternatif: [{ ...a.alternatif[0], nilai: { k1: 121 } }, a.alternatif[1]],
      }),
    ).toBe(false);
    expect(apakahSamaProyek(a, { ...a, diperbaruiPada: "2026-01-02T00:00:00.000Z" })).toBe(
      false,
    );
  });
});

describe("reducerSalinanKerja", () => {
  it("memulai bersih dengan salinan dan baseline yang sama", () => {
    const proyek = proyekAwal();
    const state = buatStateSalinanKerja(proyek);
    expect(state.dirty).toBe(false);
    expect(state.sedangMenyimpan).toBe(false);
    expect(state.galatSimpan).toBeNull();
    expect(state.salinan).toBe(proyek);
    expect(state.tersimpan).toBe(proyek);
  });

  it("mutasi kriteria menandai dirty tanpa mengubah baseline", () => {
    const state = buatStateSalinanKerja(proyekAwal());
    const baru = reducerSalinanKerja(state, {
      type: "tambahKriteria",
      input: { nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      id: "k2",
    });

    expect(baru.salinan.kriteria).toHaveLength(2);
    expect(baru.tersimpan.kriteria).toHaveLength(1);
    expect(baru.dirty).toBe(true);
    expect(state.salinan.kriteria).toHaveLength(1);
  });

  it("menghapus kriteria membersihkan nilai supplier pada salinan kerja", () => {
    const state = buatStateSalinanKerja(proyekAwal());
    const baru = reducerSalinanKerja(state, { type: "hapusKriteria", id: "k1" });

    expect(baru.salinan.kriteria).toEqual([]);
    expect(baru.salinan.alternatif.every((item) => Object.keys(item.nilai).length === 0)).toBe(
      true,
    );
    expect(baru.tersimpan.alternatif[0].nilai).toEqual({ k1: 120 });
    expect(baru.dirty).toBe(true);
  });

  it("kembali bersih bila salinan dikembalikan persis seperti tersimpan", () => {
    const state = buatStateSalinanKerja(proyekAwal());
    const diubah = reducerSalinanKerja(state, {
      type: "ubahKriteria",
      id: "k1",
      input: { nama: "Biaya", tipe: "cost", bobot: 0.7 },
    });
    expect(diubah.dirty).toBe(true);

    const kembali = reducerSalinanKerja(diubah, {
      type: "ubahKriteria",
      id: "k1",
      input: { nama: "Harga", tipe: "cost", bobot: 0.4 },
    });
    expect(kembali.dirty).toBe(false);
  });

  it("simpan berhasil membersihkan dirty dan memakai dokumen tersimpan", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "tambahKriteria",
      input: { nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      id: "k2",
    });
    const salinanTersimpan = state.salinan;
    const tersimpanBaru: Proyek = {
      ...state.salinan,
      diperbaruiPada: "2026-02-01T00:00:00.000Z",
    };

    state = reducerSalinanKerja(state, { type: "mulaiSimpan" });
    expect(state.sedangMenyimpan).toBe(true);
    expect(state.galatSimpan).toBeNull();

    state = reducerSalinanKerja(state, {
      type: "simpanBerhasil",
      proyek: tersimpanBaru,
      salinanTersimpan,
    });
    expect(state.sedangMenyimpan).toBe(false);
    expect(state.dirty).toBe(false);
    expect(state.salinan).toEqual(tersimpanBaru);
    expect(state.tersimpan).toEqual(tersimpanBaru);
    expect(state.galatSimpan).toBeNull();
  });

  it("simpan gagal mempertahankan salinan kerja dan status dirty", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "tambahKriteria",
      input: { nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      id: "k2",
    });
    const salinan = state.salinan;

    state = reducerSalinanKerja(state, { type: "mulaiSimpan" });
    state = reducerSalinanKerja(state, { type: "simpanGagal", pesan: "Gagal jaringan." });

    expect(state.sedangMenyimpan).toBe(false);
    expect(state.galatSimpan).toBe("Gagal jaringan.");
    expect(state.salinan).toBe(salinan);
    expect(state.dirty).toBe(true);
    expect(state.tersimpan).toEqual(proyekAwal());
  });

  it("impor berhasil menjadikan proyek tersimpan sebagai salinan kerja bersih", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "ketikNilai",
      supplierId: "s1",
      kriteriaId: "k1",
      teks: "abc",
    });
    state = reducerSalinanKerja(state, { type: "mulaiSimpan" });
    const hasilImpor: Proyek = {
      ...proyekAwal(),
      kriteria: [{ id: "k2", nama: "Kualitas", tipe: "benefit", bobot: 1 }],
      alternatif: [{ id: "s1", nama: "Supplier A", nilai: { k2: 4 } }],
      diperbaruiPada: "2026-03-01T00:00:00.000Z",
    };

    state = reducerSalinanKerja(state, {
      type: "imporBerhasil",
      proyek: hasilImpor,
    });

    expect(state.salinan).toEqual(hasilImpor);
    expect(state.tersimpan).toEqual(hasilImpor);
    expect(state.dirty).toBe(false);
    expect(state.sedangMenyimpan).toBe(false);
    expect(state.galatSimpan).toBeNull();
    expect(state.draftNilai).toEqual({});
  });

  it("perubahan selama penyimpanan tidak hilang saat simpan berhasil", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, { type: "mulaiSimpan" });
    const salinanTersimpan = state.salinan;
    state = reducerSalinanKerja(state, {
      type: "tambahKriteria",
      input: { nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
      id: "k2",
    });
    const salinanTerbaru = state.salinan;

    state = reducerSalinanKerja(state, {
      type: "simpanBerhasil",
      proyek: {
        ...salinanTersimpan,
        diperbaruiPada: "2026-02-01T00:00:00.000Z",
      },
      salinanTersimpan,
    });

    expect(state.salinan).toBe(salinanTerbaru);
    expect(state.dirty).toBe(true);
    expect(state.sedangMenyimpan).toBe(false);
  });
});

describe("periksaKelayakanSimpan", () => {
  it("mengembalikan null untuk proyek valid", () => {
    expect(periksaKelayakanSimpan(proyekAwal())).toBeNull();
  });

  it("menolak proyek tanpa nama", () => {
    expect(periksaKelayakanSimpan({ ...proyekAwal(), nama: "  " })).toMatch(/nama/i);
  });

  it("menolak kriteria dengan nama duplikat atau bobot tidak valid", () => {
    const dasar = proyekAwal();
    expect(
      periksaKelayakanSimpan({
        ...dasar,
        kriteria: [
          ...dasar.kriteria,
          { id: "k2", nama: "harga", tipe: "benefit", bobot: 0.6 },
        ],
      }),
    ).toMatch(/harga/i);
    expect(
      periksaKelayakanSimpan({
        ...dasar,
        kriteria: [{ ...dasar.kriteria[0], bobot: 0 }],
      }),
    ).toMatch(/bobot/i);
  });

  it("menolak nama supplier duplikat dan nilai tidak valid", () => {
    const dasar = proyekAwal();
    expect(
      periksaKelayakanSimpan({
        ...dasar,
        alternatif: [
          ...dasar.alternatif,
          { id: "s3", nama: " supplier a ", nilai: {} },
        ],
      }),
    ).toMatch(/supplier a/i);
    expect(
      periksaKelayakanSimpan({
        ...dasar,
        alternatif: [{ ...dasar.alternatif[0], nilai: { k1: -5 } }],
      }),
    ).toMatch(/tidak valid/i);
  });
});

describe("reducer aksi supplier dan nilai", () => {
  it("menambah, mengubah nama, dan menghapus supplier", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "tambahSupplier",
      input: { nama: "  Supplier C  " },
      id: "s3",
    });
    expect(state.salinan.alternatif[2]).toEqual({ id: "s3", nama: "Supplier C", nilai: {} });
    expect(state.dirty).toBe(true);

    state = reducerSalinanKerja(state, {
      type: "ubahSupplier",
      id: "s1",
      input: { nama: "Supplier A Baru" },
    });
    expect(state.salinan.alternatif[0]).toEqual({
      id: "s1",
      nama: "Supplier A Baru",
      nilai: { k1: 120 },
    });

    state = reducerSalinanKerja(state, { type: "hapusSupplier", id: "s3" });
    expect(state.salinan.alternatif).toHaveLength(2);
  });

  it("mengetik nilai valid memperbarui salinan dan merapikan draft saat blur", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "ketikNilai",
      supplierId: "s1",
      kriteriaId: "k1",
      teks: "125.5",
    });
    expect(state.salinan.alternatif[0].nilai.k1).toBe(125.5);
    expect(state.dirty).toBe(true);
    expect(hitungNilaiTidakValid(state)).toBe(0);

    state = reducerSalinanKerja(state, {
      type: "rapikanNilai",
      supplierId: "s1",
      kriteriaId: "k1",
    });
    expect(state.draftNilai[kunciSelNilai("s1", "k1")]).toBeUndefined();
    expect(state.salinan.alternatif[0].nilai.k1).toBe(125.5);
  });

  it("menolak input sel tidak valid tanpa memasukkannya ke salinan kerja dan memblokir hitungan simpan", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "ketikNilai",
      supplierId: "s1",
      kriteriaId: "k1",
      teks: "abc",
    });
    const draft = state.draftNilai[kunciSelNilai("s1", "k1")];
    expect(draft?.pesan).toBeTruthy();
    expect(draft?.teks).toBe("abc");
    expect(Object.prototype.hasOwnProperty.call(state.salinan.alternatif[0].nilai, "k1")).toBe(false);
    expect(hitungNilaiTidakValid(state)).toBe(1);
    expect(periksaKelayakanSimpan(state.salinan)).toBeNull();
  });

  it("mengosongkan sel menghapus kunci nilai dan draft", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "ketikNilai",
      supplierId: "s1",
      kriteriaId: "k1",
      teks: "   ",
    });
    expect(state.salinan.alternatif[0].nilai).toEqual({});
    expect(state.draftNilai[kunciSelNilai("s1", "k1")]).toBeUndefined();
    expect(state.dirty).toBe(true);
  });

  it("menghapus kriteria atau supplier membersihkan draft sel terkait", () => {
    let state = buatStateSalinanKerja(proyekAwal());
    state = reducerSalinanKerja(state, {
      type: "ketikNilai",
      supplierId: "s1",
      kriteriaId: "k1",
      teks: "-3",
    });
    state = reducerSalinanKerja(state, {
      type: "ketikNilai",
      supplierId: "s2",
      kriteriaId: "k1",
      teks: "1",
    });
    expect(hitungNilaiTidakValid(state)).toBe(1);

    state = reducerSalinanKerja(state, { type: "hapusSupplier", id: "s1" });
    expect(hitungNilaiTidakValid(state)).toBe(0);
    expect(state.draftNilai[kunciSelNilai("s1", "k1")]).toBeUndefined();
    expect(state.draftNilai[kunciSelNilai("s2", "k1")]?.teks).toBe("1");
  });
});
