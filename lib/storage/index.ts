import { MODE_OPERASI } from "@/lib/config/mode";
import { FirestoreRepository } from "./firestore-repository";
import { LocalStorageRepository } from "./local-storage-repository";
import type { ProyekRepository } from "./types";

let repositoriTunggal: ProyekRepository | null = null;

export function getRepositori(): ProyekRepository {
  if (repositoriTunggal === null) {
    repositoriTunggal =
      MODE_OPERASI === "firebase"
        ? new FirestoreRepository()
        : new LocalStorageRepository();
  }
  return repositoriTunggal;
}

export type { ProyekRepository, Unsubscribe } from "./types";
