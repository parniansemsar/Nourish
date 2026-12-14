import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AlertTriangle, Leaf, Package, Scale, Truck } from "lucide-react";
import { getStock } from "@/lib/data/operations";
import { UpdateStock } from "@/components/forms/stock-form";
import { Badge, Card, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { formatDate, formatPounds } from "@/lib/format";

export const metadata: Metadata = { title: "Inventory" };

/** Foods at or below this many pounds are flagged as low. */
const LOW_STOCK_LB = 20;

export default function InventoryPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Stock room · Fighting Hunger. Feeding Hope." title="Inventory">
        Current pounds on hand for every food. Stock goes up automatically when a rescue is logged; use Update stock after food is handed out.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <InventoryView />
      </Suspense>
    </div>
  );
}

async function InventoryView() {
  await connection();
  const stock = await getStock();
  const total = stock.reduce((s, f) => s + f.pounds, 0);
  const low = stock.filter((f) => f.pounds <= LOW_STOCK_LB);
  const organicLbs = stock.filter((f) => f.is_organic).reduce((s, f) => s + f.pounds, 0);
  const max = Math.max(1, ...stock.map((f) => f.pounds));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Total on hand" value={formatPounds(total)} icon={<Scale className="size-4.5" />} tone="green" sub={`${stock.length} foods tracked`} />
        <StatTile
          label="Organic share"
          value={total ? `${Math.round((organicLbs / total) * 100)}%` : "–"}
          icon={<Leaf className="size-4.5" />}
          tone="orange"
          sub={`${formatPounds(organicLbs)} organic`}
        />
        <StatTile
          label={`Low stock (≤ ${LOW_STOCK_LB} lb)`}
          value={low.length}
          icon={<AlertTriangle className="size-4.5" />}
          tone="pink"
          sub={low.length ? low.map((f) => f.name).join(", ") : "Everything is stocked"}
        />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">All foods</h2>
        <Link href="/rescues" className="inline-flex items-center gap-1.5 text-sm font-semibold text-berry-600 hover:text-berry-700">
          <Truck className="size-4" aria-hidden /> Log a rescue
        </Link>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stock.map((f) => {
          const isLow = f.pounds <= LOW_STOCK_LB;
          return (
            <li key={f.food_id}>
              <Card className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 font-semibold">
                      {f.name}
                      {f.is_organic && <Leaf className="size-4 text-leaf-500" aria-label="Organic" />}
                    </p>
                    <p className="text-xs text-muted">{f.updated ? `Updated ${formatDate(f.updated, { year: false })}` : "Never stocked"}</p>
                  </div>
                  {isLow ? <Badge tone="red">Low</Badge> : <Badge tone="green">In stock</Badge>}
                </div>

                <div className="mt-4 flex items-end justify-between gap-4">
                  <p className="text-3xl font-bold tracking-tight">
                    {Math.round(f.pounds * 10) / 10}
                    <span className="ml-1 text-sm font-medium text-muted">lb</span>
                  </p>
                  <Sparkline values={f.history} />
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream">
                  <div
                    className={isLow ? "h-full rounded-full bg-berry-500" : "h-full rounded-full bg-leaf-500"}
                    style={{ width: `${(f.pounds / max) * 100}%` }}
                  />
                </div>
                {f.cultures.length > 0 && (
                  <p className="mt-3 text-xs text-muted">
                    <span className="font-medium text-ink">Cultures:</span> {f.cultures.join(", ")}
                  </p>
                )}
                <UpdateStock foodId={f.food_id} name={f.name} pounds={f.pounds} />
              </Card>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">
        <Package className="mr-1 inline size-3" aria-hidden />
        Handing out food isn’t logged per visit. Staff record the new amount with Update stock, which adds a new entry and keeps the history.
      </p>
    </div>
  );
}

/** Tiny line chart of a food's running balance over time. */
function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <span className="text-xs text-muted">{values.length ? "1 entry" : ""}</span>;
  }
  const w = 96;
  const h = 32;
  const series = [0, ...values]; // start from zero stock
  const max = Math.max(...series) || 1;
  const points = series.map((v, i) => `${(i / (series.length - 1)) * w},${h - (v / max) * (h - 2) - 1}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Stock over ${values.length} entries`}>
      <polyline points={points} fill="none" stroke="#ee0979" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
