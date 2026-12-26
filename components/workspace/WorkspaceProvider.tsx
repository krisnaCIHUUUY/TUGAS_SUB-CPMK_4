"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { KriteriaInput } from "@/lib/domain/kriteria";
import type { SupplierInput } from "@/lib/domain/supplier";
import {
  apakahSamaProyek,
  buatStateSalinanKerja,
  hitungNilaiTidakValid,
  periksaKelayakanSimpan,
  reducerSalinanKerja,
  type AksiSalinanKerja,
  type StateSalinanKerja,
} from "@/lib/domain/working-copy";
import { getRepositori } from "@/lib/storage";
import { buatRencanaImpor } from "@/lib/xlsx/plan";
import type { DataImporXlsx } from "@/lib/xlsx/types";
import { useToast } from "@/components/ui/ToastProvider";

export type StatusRuangKerja = "memuat" | "siap" | "tidakDitemukan" | "galat";

interface WorkspaceContextValue {
  status: StatusRuangKerja;
  galatMuat: string | null;
  cobaMuatUlang: () => void;
  state: StateSalinanKerja | null;
  tambahKriteria: (input: KriteriaInput) => void;
  ubahKriteria: (id: string, input: KriteriaInput) => void;
  hapusKriteria: (id: string) => void;
  tambahSupplier: (input: SupplierInput) => void;
  ubahSupplier: (id: string, input: SupplierInput) => void;
  hapusSupplier: (id: string) => void;
  ketikNilai: (supplierId: string, kriteriaId: string, teks: string) => void;
  rapikanNilai: (supplierId: string, kriteriaId: string) => void;
  simpan: () => Promise<void>;
  terapkanImpor: (data: DataImporXlsx) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const { tampilToast } = useToast();
  const [status, setStatus] = useState<StatusRuangKerja>("memuat");
  const [galatMuat, setGalatMuat] = useState<string | null>(null);
  const [state, setState] = useState<StateSalinanKerja | null>(null);
  const [percobaan, setPercobaan] = useState(0);
  const refState = useRef<StateSalinanKerja | null>(null);

  const pasangState = useCallback((berikutnya: StateSalinanKerja | null) => {
    refState.current = berikutnya;
    setState(berikutnya);
  }, []);

  useEffect(() => {
    let aktif = true;
    let unsubscribe = () => {};

    const gagalMemuat = (pesan: string) => {
      if (!aktif) return;
      setGalatMuat(pesan);
      setStatus("galat");
    };

    try {
      const repo = getRepositori();
      unsubscribe = repo.langgananProyek(
        id,
        (proyek) => {
          if (!aktif) return;
          if (proyek === null) {
            pasangState(null);
            setStatus("tidakDitemukan");
            return;
          }
          const saatIni = refState.current;
          if (saatIni === null) {
            pasangState(buatStateSalinanKerja(proyek));
          } else if (
            !saatIni.dirty &&
            !apakahSamaProyek(proyek, saatIni.tersimpan)
          ) {
            pasangState(buatStateSalinanKerja(proyek));
          }
          // Saat dirty, suntingan yang belum tersimpan tidak ditimpa data langganan.
          setGalatMuat(null);
          setStatus("siap");
        },
        (e) => gagalMemuat(e.message),
      );
    } catch (e) {
      const pesan =
        e instanceof Error ? e.message : "Terjadi kesalahan yang tidak diketahui.";
      queueMicrotask(() => gagalMemuat(pesan));
    }

    return () => {
      aktif = false;
      unsubscribe();
    };
  }, [id, percobaan, pasangState]);

  const terapkanAksi = useCallback((aksi: AksiSalinanKerja) => {
    const saatIni = refState.current;
    if (!saatIni) return;
    const berikutnya = reducerSalinanKerja(saatIni, aksi);
    refState.current = berikutnya;
    setState(berikutnya);
  }, []);

  const tambahKriteria = useCallback(
    (input: KriteriaInput) => terapkanAksi({ type: "tambahKriteria", input }),
    [terapkanAksi],
  );

  const ubahKriteria = useCallback(
    (idKriteria: string, input: KriteriaInput) =>
      terapkanAksi({ type: "ubahKriteria", id: idKriteria, input }),
    [terapkanAksi],
  );

  const hapusKriteria = useCallback(
    (idKriteria: string) =>
      terapkanAksi({ type: "hapusKriteria", id: idKriteria }),
    [terapkanAksi],
  );

  const tambahSupplier = useCallback(
    (input: SupplierInput) => terapkanAksi({ type: "tambahSupplier", input }),
    [terapkanAksi],
  );

  const ubahSupplier = useCallback(
    (idSupplier: string, input: SupplierInput) =>
      terapkanAksi({ type: "ubahSupplier", id: idSupplier, input }),
    [terapkanAksi],
  );

  const hapusSupplier = useCallback(
    (idSupplier: string) =>
      terapkanAksi({ type: "hapusSupplier", id: idSupplier }),
    [terapkanAksi],
  );

  const ketikNilai = useCallback(
    (supplierId: string, kriteriaId: string, teks: string) =>
      terapkanAksi({ type: "ketikNilai", supplierId, kriteriaId, teks }),
    [terapkanAksi],
  );

  const rapikanNilai = useCallback(
    (supplierId: string, kriteriaId: string) =>
      terapkanAksi({ type: "rapikanNilai", supplierId, kriteriaId }),
    [terapkanAksi],
  );

  const cobaMuatUlang = useCallback(() => {
    pasangState(null);
    setGalatMuat(null);
    setStatus("memuat");
    setPercobaan((nilai) => nilai + 1);
  }, [pasangState]);

  const simpan = useCallback(async () => {
    const saatIni = refState.current;
    if (!saatIni || !saatIni.dirty || saatIni.sedangMenyimpan) return;

    const jumlahTidakValid = hitungNilaiTidakValid(saatIni);
    if (jumlahTidakValid > 0) {
      tampilToast(
        `Masih ada ${jumlahTidakValid} sel dengan nilai tidak valid. Perbaiki dulu sebelum menyimpan.`,
        "galat",
      );
      return;
    }

    const kelayakan = periksaKelayakanSimpan(saatIni.salinan);
    if (kelayakan) {
      tampilToast(kelayakan, "galat");
      return;
    }

    const salinanTersimpan = saatIni.salinan;
    terapkanAksi({ type: "mulaiSimpan" });

    try {
      const repo = getRepositori();
      const proyekTersimpan = await repo.simpan(salinanTersimpan);
      terapkanAksi({
        type: "simpanBerhasil",
        proyek: proyekTersimpan,
        salinanTersimpan,
      });
      tampilToast("Perubahan berhasil disimpan.", "sukses");
    } catch (e) {
      const pesan =
        e instanceof Error && e.message
          ? e.message
          : "Terjadi kesalahan saat menyimpan perubahan.";
      terapkanAksi({ type: "simpanGagal", pesan });
      tampilToast(`Gagal menyimpan perubahan: ${pesan}`, "galat");
    }
  }, [tampilToast, terapkanAksi]);

  const terapkanImpor = useCallback(
    async (data: DataImporXlsx) => {
      const saatIni = refState.current;
      if (!saatIni) {
        throw new Error("Proyek belum siap. Tutup dialog lalu coba lagi.");
      }

      const rencana = buatRencanaImpor(saatIni.tersimpan, data);
      try {
        const repo = getRepositori();
        const proyekTersimpan = await repo.simpan(rencana.proyekHasil);
        terapkanAksi({ type: "imporBerhasil", proyek: proyekTersimpan });
        tampilToast("Impor berhasil diterapkan dan disimpan.", "sukses");
      } catch (e) {
        const pesan =
          e instanceof Error && e.message
            ? e.message
            : "Terjadi kesalahan saat menyimpan hasil impor.";
        throw new Error(pesan);
      }
    },
    [tampilToast, terapkanAksi],
  );

  const nilai = useMemo<WorkspaceContextValue>(
    () => ({
      status,
      galatMuat,
      cobaMuatUlang,
      state,
      tambahKriteria,
      ubahKriteria,
      hapusKriteria,
      tambahSupplier,
      ubahSupplier,
      hapusSupplier,
      ketikNilai,
      rapikanNilai,
      simpan,
      terapkanImpor,
    }),
    [
      status,
      galatMuat,
      cobaMuatUlang,
      state,
      tambahKriteria,
      ubahKriteria,
      hapusKriteria,
      tambahSupplier,
      ubahSupplier,
      hapusSupplier,
      ketikNilai,
      rapikanNilai,
      simpan,
      terapkanImpor,
    ],
  );

  return (
    <WorkspaceContext.Provider value={nilai}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const konteks = useContext(WorkspaceContext);
  if (!konteks) {
    throw new Error("useWorkspace harus dipakai di dalam WorkspaceProvider.");
  }
  return konteks;
}
