import { MODE_OPERASI } from "@/lib/config/mode";
import { LocalStorageRepository } from "./local-storage-repository";
import type { ProyekRepository } from "./types";

let repositoriTunggal: ProyekRepository | null = null;

export function getRepositori(): ProyekRepository {
  if (MODE_OPERASI === "firebase") {
    throw new Error("Penyimpanan Firebase belum tersedia pada tahap ini.");
  }
  if (repositoriTunggal === null) {
    repositoriTunggal = new LocalStorageRepository();
  }
  return repositoriTunggal;
}

export type { ProyekRepository, Unsubscribe } from "./types";
