"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "./cn";

const SELEKTOR_FOKUS = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function ambilFokusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(SELEKTOR_FOKUS)).filter(
    (el) => el.getAttribute("aria-hidden") !== "true",
  );
}

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const idJudul = useId();
  const idDeskripsi = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const sebelumnya =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const root = dialogRef.current;
    if (root) {
      const otomatis = root.querySelector<HTMLElement>("[data-autofocus]");
      const fokusable = ambilFokusable(root);
      const target =
        otomatis ??
        fokusable.find((el) => !el.hasAttribute("data-dialog-close")) ??
        root;
      target.focus();
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const elementDialog = dialogRef.current;
      if (!elementDialog) return;
      const fokusable = ambilFokusable(elementDialog);
      if (fokusable.length === 0) {
        event.preventDefault();
        elementDialog.focus();
        return;
      }

      const pertama = fokusable[0];
      const terakhir = fokusable[fokusable.length - 1];
      const aktif = document.activeElement;
      if (event.shiftKey && (aktif === pertama || !elementDialog.contains(aktif))) {
        event.preventDefault();
        terakhir.focus();
      } else if (!event.shiftKey && (aktif === terakhir || !elementDialog.contains(aktif))) {
        event.preventDefault();
        pertama.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflowSebelumnya;
      if (sebelumnya && document.contains(sebelumnya)) {
        sebelumnya.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-slate-950/45"
        onClick={() => onCloseRef.current()}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        aria-describedby={description ? idDeskripsi : undefined}
        tabIndex={-1}
        className={cn(
          "relative z-10 max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl shadow-slate-950/10 ring-1 ring-rule focus:outline-none",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={idJudul} className="text-lg font-semibold tracking-tight text-ink">
              {title}
            </h2>
            {description ? (
              <p id={idDeskripsi} className="mt-1 text-sm leading-relaxed text-ink-soft">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            data-dialog-close
            onClick={() => onCloseRef.current()}
            aria-label="Tutup dialog"
            className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-plum-50 hover:text-plum-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children ? (
          <div className="px-5 py-5 sm:px-6">{children}</div>
        ) : null}
        {footer ? (
          <div className="flex flex-col-reverse gap-2 border-t border-rule bg-plum-50/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
