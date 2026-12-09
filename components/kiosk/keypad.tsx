"use client";
// Big touch-friendly phone keypad for the welcome kiosk. Also accepts the
// physical keyboard (digits, Backspace, Enter).
import { useEffect } from "react";
import { Delete } from "lucide-react";
import { cn } from "@/lib/format";

export function formatPhone(digits: string) {
  const d = digits.padEnd(10, "_");
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6, 10)}`;
}

export function PhoneKeypad({
  value,
  onChange,
  onSubmit,
  submitLabel,
  busyLabel = "One moment…",
  clearLabel = "Clear",
  busy,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  submitLabel: string;
  busyLabel?: string;
  clearLabel?: string;
  busy?: boolean;
}) {
  const complete = value.length === 10;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (/^\d$/.test(e.key) && value.length < 10) onChange(value + e.key);
      else if (e.key === "Backspace") onChange(value.slice(0, -1));
      else if (e.key === "Enter" && complete && !busy) onSubmit();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [value, onChange, onSubmit, complete, busy]);

  const key = "grid h-16 place-items-center rounded-2xl bg-paper text-2xl font-semibold shadow-card transition active:scale-95 sm:h-18";

  return (
    <div className="mx-auto w-full max-w-sm" dir="ltr">
      <p
        className="mb-5 rounded-2xl border-2 border-line bg-paper py-4 text-center font-mono text-3xl tracking-widest sm:text-4xl"
        aria-live="polite"
        aria-label={`Phone number: ${value.split("").join(" ") || "empty"}`}
      >
        {formatPhone(value).split("").map((c, i) => (
          <span key={i} className={c === "_" ? "text-line" : "text-ink"}>
            {c}
          </span>
        ))}
      </p>
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className={key} onClick={() => value.length < 10 && onChange(value + d)}>
            {d}
          </button>
        ))}
        <button type="button" className={cn(key, "text-base text-muted")} onClick={() => onChange("")}>
          {clearLabel}
        </button>
        <button type="button" className={key} onClick={() => value.length < 10 && onChange(value + "0")}>
          0
        </button>
        <button type="button" className={key} onClick={() => onChange(value.slice(0, -1))} aria-label="Delete last digit">
          <Delete className="size-6" />
        </button>
      </div>
      <button
        type="button"
        disabled={!complete || busy}
        onClick={onSubmit}
        className="mt-5 w-full rounded-full bg-berry-500 py-4 text-lg font-semibold tracking-wide text-white uppercase shadow-lg transition hover:bg-berry-600 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted disabled:shadow-none"
      >
        {busy ? busyLabel : submitLabel}
      </button>
    </div>
  );
}
