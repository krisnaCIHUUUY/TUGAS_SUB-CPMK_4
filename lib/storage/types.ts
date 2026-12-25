import type { Proyek, ProyekInput } from "@/lib/domain/proyek";

export type Unsubscribe = () => void;

export interface ProyekRepository {
  daftar(): Promise<Proyek[]>;
  ambil(id: string): Promise<Proyek | null>;
  buat(input: ProyekInput): Promise<Proyek>;
  simpan(proyek: Proyek): Promise<Proyek>;
  hapus(id: string): Promise<void>;
  langgananDaftar(
    onData: (daftar: Proyek[]) => void,
    onError?: (galat: Error) => void,
  ): Unsubscribe;
  langgananProyek(
    id: string,
    onData: (proyek: Proyek | null) => void,
    onError?: (galat: Error) => void,
  ): Unsubscribe;
}
