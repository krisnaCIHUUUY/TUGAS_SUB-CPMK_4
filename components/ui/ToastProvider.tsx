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
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "./cn";

export type ToastTipe = "sukses" | "galat" | "info";

interface ToastItem {
  id: number;
  pesan: string;
  tipe: ToastTipe;
}

interface ToastContextValue {
  tampilToast: (pesan: string, tipe?: ToastTipe) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const gayaToast: Record<ToastTipe, string> = {
  sukses: "border-emerald-200 bg-white text-emerald-900",
  galat: "border-rose-200 bg-white text-rose-900",
  info: "border-slate-200 bg-white text-slate-800",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idBerikutnya = useRef(0);
  const timer = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const hapusToast = useCallback((id: number) => {
    const t = timer.current.get(id);
    if (t) {
      clearTimeout(t);
      timer.current.delete(id);
    }
    setToasts((sebelumnya) => sebelumnya.filter((item) => item.id !== id));
  }, []);

  const tampilToast = useCallback(
    (pesan: string, tipe: ToastTipe = "sukses") => {
      const id = ++idBerikutnya.current;
      setToasts((sebelumnya) => [...sebelumnya, { id, pesan, tipe }]);
      const t = setTimeout(() => hapusToast(id), 4500);
      timer.current.set(id, t);
    },
    [hapusToast],
  );

  useEffect(() => {
    const mapTimer = timer.current;
    return () => {
      for (const t of mapTimer.values()) clearTimeout(t);
      mapTimer.clear();
    };
  }, []);

  const nilai = useMemo(() => ({ tampilToast }), [tampilToast]);

  return (
    <ToastContext.Provider value={nilai}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:left-auto sm:w-full sm:max-w-sm"
      >
        {toasts.map((item) => {
          const Ikon =
            item.tipe === "sukses"
              ? CheckCircle2
              : item.tipe === "galat"
                ? AlertCircle
                : Info;
          return (
            <div
              key={item.id}
              role={item.tipe === "galat" ? "alert" : "status"}
              className={cn(
                "pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg shadow-slate-900/10",
                gayaToast[item.tipe],
              )}
            >
              <Ikon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="min-w-0 flex-1 break-words">{item.pesan}</p>
              <button
                type="button"
                onClick={() => hapusToast(item.id)}
                aria-label="Tutup notifikasi"
                className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const konteks = useContext(ToastContext);
  if (!konteks) {
    throw new Error("useToast harus dipakai di dalam ToastProvider.");
  }
  return konteks;
}
