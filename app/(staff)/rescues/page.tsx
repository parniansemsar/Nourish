import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, Scale, Store, Truck } from "lucide-react";
import { listFoods, listPartners, listRescues } from "@/lib/data/operations";
import { Card, CardHeader, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { formatDate, formatPounds } from "@/lib/format";
import { AddPartnerForm, LogRescueForm } from "@/components/forms/rescue-forms";

export const metadata: Metadata = { title: "Rescues" };

export default function RescuesPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Food rescue · Fighting Hunger. Feeding Hope." title="Rescues">
        Log food donated by partners. Every item is added to inventory automatically by the database trigger.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <RescuesView />
      </Suspense>
    </div>
  );
}

async function RescuesView() {
  await connection();
  const [rescues, partners, foods] = await Promise.all([listRescues(), listPartners(), listFoods()]);
  const totalLbs = partners.reduce((s, p) => s + p.total_lbs, 0);
  const maxLbs = Math.max(1, ...partners.map((p) => p.total_lbs));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Rescues logged" value={rescues.length} icon={<Truck className="size-4.5" />} tone="pink" />
        <StatTile label="Pounds rescued" value={formatPounds(totalLbs)} icon={<Scale className="size-4.5" />} tone="green" />
        <StatTile label="Partners" value={partners.length} icon={<Store className="size-4.5" />} tone="orange" />
      </div>

      <Card>
        <CardHeader title="Log a rescue" icon={<Truck className="size-4 text-berry-500" aria-hidden />} />
        <LogRescueForm partners={partners.map((p) => ({ id: p.partner_id, name: p.name }))} foods={foods} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="overflow-hidden">
          <CardHeader title="Recent rescues" icon={<Truck className="size-4 text-berry-500" aria-hidden />} />
          <ul className="divide-y divide-line">
            {rescues.map((r) => (
              <li key={r.rescue_id} className="px-5 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">
                    {r.partner ?? "Unknown partner"} <span className="text-xs font-normal text-muted">#{r.rescue_id}</span>
                  </p>
                  <p className="text-sm text-muted">
                    {formatDate(r.date, { year: false })} · <span className="font-semibold text-ink">{formatPounds(r.total_lbs)}</span>
                  </p>
                </div>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {r.items.map((i) => (
                    <li key={i.name} className="rounded-lg bg-leaf-50 px-2 py-0.5 text-xs text-leaf-900">
                      {i.name} <span className="text-leaf-600">{formatPounds(i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Partners" icon={<Building2 className="size-4 text-berry-500" aria-hidden />} action={<span className="text-xs text-muted">Pounds donated</span>} />
            <ul className="space-y-3 p-5">
              {partners.map((p) => (
                <li key={p.partner_id}>
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="truncate">{p.name}</span>
                    <span className="shrink-0 font-semibold">{formatPounds(p.total_lbs)}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-cream">
                    <div className="bg-nourish-gradient h-full rounded-full" style={{ width: `${(p.total_lbs / maxLbs) * 100}%` }} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {p.rescues} {p.rescues === 1 ? "rescue" : "rescues"}{p.last_rescue ? ` · last ${formatDate(p.last_rescue, { weekday: false, year: false })}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Add a partner" icon={<Store className="size-4 text-berry-500" aria-hidden />} />
            <AddPartnerForm />
          </Card>
        </div>
      </div>
    </div>
  );
}
