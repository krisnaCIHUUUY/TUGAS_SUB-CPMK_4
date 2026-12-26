import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "./cn";

const kelasField =
  "w-full rounded-lg border border-rule-strong bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-slate-500 focus-visible:border-plum-600 focus-visible:ring-2 focus-visible:ring-plum-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

interface KelasUmum {
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & KelasUmum & { id?: string }
>(function Input({ label, error, hint, className, containerClassName, id, ...props }, ref) {
  const idOtomatis = useId();
  const idInput = id ?? idOtomatis;
  const idDeskripsi = error ? `${idInput}-galat` : hint ? `${idInput}-petunjuk` : undefined;

  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      <label htmlFor={idInput} className="block text-sm font-medium text-ink">
        {label}
        {props.required && (
          <span aria-hidden="true" className="ml-0.5 text-rose-700">
            *
          </span>
        )}
      </label>
      <input
        ref={ref}
        id={idInput}
        aria-invalid={error ? true : undefined}
        aria-describedby={idDeskripsi}
        className={cn(kelasField, "min-h-11", error && "border-rose-500 focus-visible:ring-rose-200", className)}
        {...props}
      />
      {error ? (
        <p id={idDeskripsi} className="text-sm text-rose-700">
          {error}
        </p>
      ) : hint ? (
        <p id={idDeskripsi} className="text-xs leading-relaxed text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & KelasUmum & { id?: string }
>(function Textarea({ label, error, hint, className, containerClassName, id, ...props }, ref) {
  const idOtomatis = useId();
  const idTextarea = id ?? idOtomatis;
  const idDeskripsi = error ? `${idTextarea}-galat` : hint ? `${idTextarea}-petunjuk` : undefined;

  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      <label htmlFor={idTextarea} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        ref={ref}
        id={idTextarea}
        aria-invalid={error ? true : undefined}
        aria-describedby={idDeskripsi}
        className={cn(
          kelasField,
          "min-h-24 resize-y",
          error && "border-rose-500 focus-visible:ring-rose-200",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={idDeskripsi} className="text-sm text-rose-700">
          {error}
        </p>
      ) : hint ? (
        <p id={idDeskripsi} className="text-xs leading-relaxed text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
