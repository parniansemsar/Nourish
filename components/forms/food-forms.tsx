"use client";
import { useOptimistic, useState, useTransition } from "react";
import { Check, Leaf } from "lucide-react";
import { addCultureAction, addFoodAction, toggleCulturalFoodAction } from "@/app/actions";
import type { ActionResult } from "@/lib/types";
import { ActionForm, Checkbox, Field, FormMessage, Input } from "@/components/form";
import { Card } from "@/components/ui";
import { cn } from "@/lib/format";

type Props = {
  foods: { food_id: number; name: string; is_organic: boolean | null }[];
  cultures: { culture_id: number; name: string; households: number }[];
  links: string[]; // "cultureId:foodId"
};

/** Grid of foods × cultures. Clicking a cell links or unlinks them instantly. */
export function FoodCultureMatrix({ foods, cultures, links }: Props) {
  const [optimistic, toggle] = useOptimistic(new Set(links), (set: Set<string>, key: string) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });
  const [, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function onToggle(cultureId: number, foodId: number) {
    const key = `${cultureId}:${foodId}`;
    const linked = !optimistic.has(key);
    startTransition(async () => {
      toggle(key);
      const r = await toggleCulturalFoodAction(cultureId, foodId, linked);
      setResult(r.ok ? null : r);
    });
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="sticky left-0 bg-paper px-5 py-3 text-left text-xs font-semibold text-muted">
                Food
              </th>
              {cultures.map((c) => (
                <th key={c.culture_id} scope="col" className="px-2 py-3 text-center text-xs font-semibold">
                  <span className="block">{c.name}</span>
                  <span className="font-normal text-muted">{c.households} households</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {foods.map((f) => (
              <tr key={f.food_id} className="hover:bg-cream/60">
                <th scope="row" className="sticky left-0 bg-paper px-5 py-2 text-left font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    {f.name}
                    {f.is_organic && <Leaf className="size-3.5 text-leaf-500" aria-label="Organic" />}
                  </span>
                </th>
                {cultures.map((c) => {
                  const on = optimistic.has(`${c.culture_id}:${f.food_id}`);
                  return (
                    <td key={c.culture_id} className="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => onToggle(c.culture_id, f.food_id)}
                        aria-pressed={on}
                        aria-label={`${f.name} for ${c.name}`}
                        className={cn(
                          "inline-grid size-8 place-items-center rounded-lg border transition",
                          on ? "border-leaf-500 bg-leaf-500 text-white" : "border-line text-transparent hover:border-berry-500",
                        )}
                      >
                        <Check className="size-4" />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result && (
        <div className="border-t border-line px-5 py-3">
          <FormMessage result={result} />
        </div>
      )}
    </Card>
  );
}

export function AddFoodForm() {
  return (
    <ActionForm action={addFoodAction} submitLabel="Add food" className="p-5">
      <Field label="Food name">
        <Input name="name" required maxLength={60} placeholder="Lentils" />
      </Field>
      <Checkbox name="is_organic" label="Organic" />
    </ActionForm>
  );
}

export function AddCultureForm() {
  return (
    <ActionForm action={addCultureAction} submitLabel="Add culture" className="p-5">
      <Field label="Culture name">
        <Input name="name" required maxLength={60} placeholder="West African" />
      </Field>
    </ActionForm>
  );
}
