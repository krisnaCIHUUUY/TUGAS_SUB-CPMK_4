export const KUNCI_ENV_FIREBASE = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_OWNER_EMAIL",
] as const;

export type KunciEnvFirebase = (typeof KUNCI_ENV_FIREBASE)[number];
export type EnvPublik = Partial<Record<KunciEnvFirebase, string | undefined>>;
export type ModeOperasi = "firebase" | "lokal";

export function deteksiMode(env: EnvPublik): ModeOperasi {
  const lengkap = KUNCI_ENV_FIREBASE.every((kunci) => {
    const nilai = env[kunci];
    return typeof nilai === "string" && nilai.trim().length > 0;
  });
  return lengkap ? "firebase" : "lokal";
}

export function bacaEnvPublik(): EnvPublik {
  return {
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    NEXT_PUBLIC_OWNER_EMAIL: process.env.NEXT_PUBLIC_OWNER_EMAIL,
  };
}

export const MODE_OPERASI: ModeOperasi = deteksiMode(bacaEnvPublik());
