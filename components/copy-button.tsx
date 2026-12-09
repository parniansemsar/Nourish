"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ text, label = "Copy text" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard can be blocked (e.g. non-HTTPS); nothing else to do.
        }
      }}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold hover:bg-cream"
    >
      {copied ? <Check className="size-4 text-leaf-600" /> : <Copy className="size-4" />}
      {copied ? "Copied" : label}
    </button>
  );
}
