"use client";
// "Update stock" on each Inventory card: staff type the pounds on the shelf now.
// Saving adds a new Inventory row; nothing is deleted.
import { useState } from "react";
import { PencilLine, X } from "lucide-react";
import { setStockAction } from "@/app/actions";
import { ActionForm, Field, Input } from "@/components/form";

export function UpdateStock({ foodId, name, pounds }: { foodId: number; name: string; pounds: number }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-auto inline-flex items-center gap-1.5 self-start pt-4 text-sm font-semibold text-berry-600 hover:text-berry-700"
      >
        <PencilLine className="size-4" aria-hidden /> Update stock
      </button>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-line bg-cream/60 p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">Update {name}</p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted hover:text-ink">
          <X className="size-4" />
        </button>
      </div>
      <ActionForm action={setStockAction} submitLabel="Save" resetOnSuccess={false} onSuccess={() => setOpen(false)}>
        <input type="hidden" name="food_id" value={foodId} />
        <Field label={`Pounds on the shelf now (currently ${Math.round(pounds * 10) / 10} lb)`}>
          <Input name="pounds" type="number" inputMode="decimal" min={0} step={0.1} required autoFocus placeholder="20" />
        </Field>
        <p className="text-xs text-muted">Adds a new inventory entry. Earlier entries are kept as history.</p>
      </ActionForm>
    </div>
  );
}
