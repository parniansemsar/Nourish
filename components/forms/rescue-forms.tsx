"use client";
import { useState } from "react";
import { Leaf, Plus, X } from "lucide-react";
import { addPartnerAction, logRescueAction } from "@/app/actions";
import { ActionForm, Field, Input, Select } from "@/components/form";

type Food = { food_id: number; name: string; is_organic: boolean | null };

/** Donation form with as many food rows as needed. */
export function LogRescueForm({ partners, foods }: { partners: { id: number; name: string }[]; foods: Food[] }) {
  const [rows, setRows] = useState([0]);
  const [nextKey, setNextKey] = useState(1);

  return (
    <ActionForm
      action={logRescueAction}
      submitLabel="Save rescue"
      className="p-5"
      onSuccess={() => {
        setRows([nextKey]);
        setNextKey(nextKey + 1);
      }}
    >
      <Field label="Partner" className="max-w-sm">
        <Select name="partner_id" required defaultValue="">
          <option value="" disabled>
            Choose a partner…
          </option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </Field>

      <div>
        <span className="mb-1.5 block text-xs font-semibold">Items</span>
        <ul className="space-y-2">
          {rows.map((key, i) => (
            <li key={key} className="flex items-center gap-2">
              <Select name="food_id" required defaultValue="" aria-label={`Food ${i + 1}`} className="max-w-xs">
                <option value="" disabled>
                  Choose a food…
                </option>
                {foods.map((f) => (
                  <option key={f.food_id} value={f.food_id}>
                    {f.name}
                    {f.is_organic ? " (organic)" : ""}
                  </option>
                ))}
              </Select>
              <div className="relative w-36">
                <Input
                  name="quantity"
                  type="number"
                  min="0.1"
                  max="5000"
                  step="0.1"
                  required
                  placeholder="0"
                  aria-label={`Pounds of food ${i + 1}`}
                  className="pr-10"
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted">lb</span>
              </div>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows(rows.filter((k) => k !== key))}
                  className="rounded-lg p-2 text-muted hover:bg-berry-50 hover:text-berry-600"
                  aria-label={`Remove item ${i + 1}`}
                >
                  <X className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            setRows([...rows, nextKey]);
            setNextKey(nextKey + 1);
          }}
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-berry-600 hover:text-berry-700"
        >
          <Plus className="size-4" /> Add another food
        </button>
        <p className="mt-2 flex items-center gap-1 text-xs text-muted">
          <Leaf className="size-3 text-leaf-500" aria-hidden /> Saved together: if any item fails, nothing is saved.
        </p>
      </div>
    </ActionForm>
  );
}

export function AddPartnerForm() {
  return (
    <ActionForm action={addPartnerAction} submitLabel="Add partner" className="p-5">
      <Field label="Partner name">
        <Input name="name" required maxLength={80} placeholder="Midway Community Market" />
      </Field>
    </ActionForm>
  );
}
