import { describe, expect, it } from "vitest";
import { deteksiMode, KUNCI_ENV_FIREBASE } from "./mode";

const envLengkap = {
  NEXT_PUBLIC_FIREBASE_API_KEY: "api-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:2:web:3",
  NEXT_PUBLIC_OWNER_EMAIL: "owner@example.com",
};

describe("deteksiMode", () => {
  it("memakai Mode Firebase bila kelima env tersedia", () => {
    expect(deteksiMode(envLengkap)).toBe("firebase");
  });

  it.each(KUNCI_ENV_FIREBASE)("memakai Mode Lokal bila %s hilang", (kunci) => {
    const env = { ...envLengkap, [kunci]: undefined };
    expect(deteksiMode(env)).toBe("lokal");
  });

  it.each(KUNCI_ENV_FIREBASE)("memakai Mode Lokal bila %s kosong", (kunci) => {
    const env = { ...envLengkap, [kunci]: "   " };
    expect(deteksiMode(env)).toBe("lokal");
  });

  it("memakai Mode Lokal bila semua env kosong", () => {
    expect(deteksiMode({})).toBe("lokal");
  });
});
