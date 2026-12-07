"use client";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-berry-500 px-6 py-3 text-sm font-semibold tracking-wide text-white uppercase hover:bg-berry-600"
    >
      <Printer className="size-4" /> Print
    </button>
  );
}
