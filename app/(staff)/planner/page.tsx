import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Boxes, Leaf, Network, ShieldAlert, Users } from "lucide-react";
import { planFairShare, UNIT_LB } from "@/lib/agents/fair-share";
import { Badge, Card, CardHeader, EmptyState, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { formatPounds } from "@/lib/format";

export const metadata: Metadata = { title: "Fair-share planner" };

const SHARES = [25, 50, 75];

export default function PlannerPage({ searchParams }: PageProps<"/planner">) {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="CSP agent · Fighting Hunger. Feeding Hope." title="Fair-share planner">
        Suggests how to split this week’s food fairly between enrolled households, by size and cultural preference.
        It only suggests; nothing is saved.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Planner searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Planner({ searchParams }: { searchParams: PageProps<"/planner">["searchParams"] }) {
  await connection();
  const params = await searchParams;
  const share = SHARES.includes(Number(params.share)) ? Number(params.share) : 50;
  const organicFirst = params.organic !== "0";
  const plan = await planFairShare(share, organicFirst);
  const s = plan.stats;
  const handedOut = plan.households.reduce((sum, h) => sum + h.totalLb, 0);

  return (
    <div className="space-y-6">
      {/* Controls (a plain GET form, so the URL describes the plan) */}
      <Card className="p-5">
        <form className="flex flex-wrap items-end gap-6" action="/planner">
          <fieldset>
            <legend className="mb-2 text-xs font-semibold">Share of current stock to hand out</legend>
            <div className="flex gap-2">
              {SHARES.map((p) => (
                <label key={p} className="cursor-pointer">
                  <input type="radio" name="share" value={p} defaultChecked={p === share} className="peer sr-only" />
                  <span className="block rounded-full border border-line px-4 py-2 text-sm font-semibold peer-checked:border-berry-500 peer-checked:bg-berry-500 peer-checked:text-white">
                    {p}%
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="hidden" name="organic" value="0" />
            <input type="checkbox" name="organic" value="1" defaultChecked={organicFirst} className="size-4 accent-berry-500" />
            Offer organic food to immunocompromised households first
          </label>
          <button className="rounded-full bg-berry-500 px-6 py-2.5 text-sm font-semibold tracking-wide text-white uppercase hover:bg-berry-600">
            Plan
          </button>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatTile label="Households planned" value={s.householdsPlanned} sub="With a current enrollment" icon={<Users className="size-4.5" />} tone="pink" />
        <StatTile label="Planned hand-out" value={formatPounds(handedOut)} sub={`${share}% of stock, in ${UNIT_LB}-lb units`} icon={<Boxes className="size-4.5" />} tone="green" />
        <StatTile label="Search nodes" value={s.nodes.toLocaleString()} sub={`${s.backtracks} backtracks · ${s.ms} ms`} icon={<Network className="size-4.5" />} tone="navy" />
        <StatTile
          label="Minimum share"
          value={`${Math.round(s.minRatioUsed * 100)}%`}
          sub={s.relaxations.length ? "Relaxed to find a plan" : "Every household reaches it"}
          icon={<Users className="size-4.5" />}
          tone="orange"
        />
      </div>

      {s.relaxations.length > 0 && (
        <p className="rounded-2xl border border-sun-100 bg-sun-50 p-4 text-sm text-sun-700">{s.relaxations.join(" ")}</p>
      )}

      {plan.households.length === 0 ? (
        <EmptyState title="No enrolled households">Enroll or renew households to plan a distribution.</EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plan.households.map((h) => (
            <Card key={h.household_id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{h.name}</p>
                  <p className="text-xs text-muted">
                    {h.size} {h.size === 1 ? "person" : "people"} · {h.cultures.length ? h.cultures.join(", ") : "no cultures listed"}
                  </p>
                </div>
                {h.immunocomp && (
                  <Badge tone="amber">
                    <ShieldAlert className="size-3" /> Immuno.
                  </Badge>
                )}
              </div>
              <div className="mt-3 flex items-baseline justify-between text-sm">
                <span className="text-2xl font-bold">{formatPounds(h.totalLb)}</span>
                <span className="text-xs text-muted">fair share {formatPounds(h.targetLb)}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream">
                <div className="bg-nourish-gradient h-full rounded-full" style={{ width: `${Math.min(100, (h.totalLb / Math.max(h.targetLb, 1)) * 100)}%` }} />
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {h.items.map((i) => (
                  <li key={i.name} className="inline-flex items-center gap-1 rounded-lg bg-leaf-50 px-2 py-0.5 text-xs text-leaf-900">
                    {i.organic && <Leaf className="size-3 text-leaf-500" aria-label="Organic" />}
                    {i.name} <span className="text-leaf-600">{i.lb} lb</span>
                  </li>
                ))}
                {h.items.length === 0 && <li className="text-xs text-muted">Nothing suitable in stock.</li>}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {plan.reserve.length > 0 && (
        <Card>
          <CardHeader title="Stays on the shelf" icon={<Boxes className="size-4 text-berry-500" aria-hidden />} />
          <ul className="flex flex-wrap gap-2 p-5">
            {plan.reserve.map((r) => (
              <li key={r.name} className="rounded-lg bg-cream px-2.5 py-1 text-sm">
                {r.name} <span className="text-muted">{formatPounds(r.lb)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* How the agent works (for the presentation) */}
      <Card>
        <CardHeader title="How this CSP agent works" icon={<Network className="size-4 text-berry-500" aria-hidden />} />
        <div className="grid gap-5 p-5 text-sm md:grid-cols-2">
          <div className="space-y-2">
            <p>
              <span className="font-semibold">Variables:</span> each {UNIT_LB}-lb unit of food planned for hand-out ({s.variables} this time).
            </p>
            <p>
              <span className="font-semibold">Domain:</span> the enrolled households that may receive it, plus “keep on the shelf.”
            </p>
            <p>
              <span className="font-semibold">Search:</span> backtracking with MRV (assign the most constrained unit first), neediest-household-first
              value ordering, and forward checking that backs up as soon as a household can no longer reach its minimum.
            </p>
          </div>
          <ul className="space-y-1.5 text-muted">
            <li><span className="font-semibold text-ink">C1 Culture:</span> only foods from the household’s cultures, or foods tied to no culture.</li>
            <li><span className="font-semibold text-ink">C2 Capacity:</span> at most the household’s fair share (proportional to size).</li>
            <li><span className="font-semibold text-ink">C3 Minimum:</span> at least {Math.round(s.minRatioUsed * 100)}% of the fair share (relaxed only if impossible).</li>
            <li><span className="font-semibold text-ink">C4 Variety:</span> no single food is more than half a basket.</li>
            <li><span className="font-semibold text-ink">Soft:</span> organic food offered to immunocompromised households first{organicFirst ? "" : " (off)"}.</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
