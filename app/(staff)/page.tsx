import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AlertTriangle, ArrowRight, CalendarX, Clock, HandHeart, Scale, Truck, Users } from "lucide-react";
import { getDashboard, getStock, listRescues } from "@/lib/data/operations";
import { Badge, Card, CardHeader, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { formatDate, formatPounds, fullName } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Fighting Hunger. Feeding Hope." title="Dashboard">
        Because when people are nourished, communities thrive. Here’s how this week is going.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-[32rem]" />}>
        <DashboardView />
      </Suspense>
    </div>
  );
}

async function DashboardView() {
  await connection();
  const [{ summary: s, weekly, renewals }, stock, rescues] = await Promise.all([getDashboard(), getStock(), listRescues(5)]);
  const maxWeek = Math.max(1, ...weekly.map((w) => w.households));
  const topStock = stock.slice(0, 6);
  const maxStock = Math.max(1, ...topStock.map((f) => f.pounds));
  const low = stock.filter((f) => f.pounds <= 20);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Households this week"
          value={s.households_week}
          sub={`${s.people_week} people fed · week of ${formatDate(s.week_start, { weekday: false, year: false })}`}
          icon={<Users className="size-4.5" />}
          tone="pink"
        />
        <StatTile
          label="Enrolled households"
          value={`${s.households_current}/${s.households_total}`}
          sub="With an enrollment from the past year"
          icon={<CalendarX className="size-4.5" />}
          tone="navy"
        />
        <StatTile
          label="Rescued, last 30 days"
          value={formatPounds(s.lbs_30d)}
          sub={`${formatPounds(s.lbs_in_stock)} on hand now`}
          icon={<Scale className="size-4.5" />}
          tone="green"
        />
        <StatTile
          label="Volunteer hours, 30 days"
          value={Math.round(s.volunteer_hours_30d * 10) / 10}
          sub={`${s.active_volunteers_30d} volunteers active`}
          icon={<HandHeart className="size-4.5" />}
          tone="orange"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Weekly visits chart */}
        <Card>
          <CardHeader title="Households served per week" icon={<Users className="size-4 text-berry-500" aria-hidden />} action={<span className="text-xs text-muted">Last 8 weeks</span>} />
          <div className="flex h-64 items-end gap-3 px-5 pt-6 pb-4" role="img" aria-label="Bar chart of households served per week">
            {weekly.map((w) => (
              <div key={w.week_start} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold">{w.households || ""}</span>
                <div
                  className="bg-nourish-gradient w-full max-w-12 rounded-t-lg"
                  style={{ height: `${Math.max(2, (w.households / maxWeek) * 100)}%`, opacity: w.households ? 1 : 0.25 }}
                />
                <span className="text-[11px] whitespace-nowrap text-muted">{formatDate(w.week_start, { weekday: false, year: false })}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Renewals */}
        <Card>
          <CardHeader title="Enrollment renewals" icon={<CalendarX className="size-4 text-berry-500" aria-hidden />} action={<span className="text-xs text-muted">Expired or due in 30 days</span>} />
          {renewals.length ? (
            <ul className="divide-y divide-line">
              {renewals.map((r) => (
                <li key={r.household_id}>
                  <Link href={`/households?id=${r.household_id}`} className="flex items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-cream">
                    <span>
                      <span className="block font-medium">{fullName(r.fname, r.lname)}</span>
                      <span className="text-xs text-muted">{r.expired ? "Expired" : "Expires"} {formatDate(r.expires_on, { weekday: false })}</span>
                    </span>
                    <Badge tone={r.expired ? "red" : "amber"}>{r.expired ? "Renew" : "Soon"}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted">No renewals due.</p>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Most stocked foods"
            icon={<Scale className="size-4 text-berry-500" aria-hidden />}
            action={
              <Link href="/inventory" className="inline-flex items-center gap-1 text-xs font-semibold text-berry-600">
                Inventory <ArrowRight className="size-3" />
              </Link>
            }
          />
          <ul className="space-y-3 p-5">
            {topStock.map((f) => (
              <li key={f.food_id}>
                <div className="flex justify-between text-sm">
                  <span>{f.name}</span>
                  <span className="font-semibold">{formatPounds(f.pounds)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-cream">
                  <div className="h-full rounded-full bg-leaf-500" style={{ width: `${(f.pounds / maxStock) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {low.length > 0 && (
            <p className="flex items-center gap-1.5 border-t border-line px-5 py-3 text-xs text-berry-700">
              <AlertTriangle className="size-3.5" aria-hidden /> Low stock: {low.map((f) => f.name).join(", ")}
            </p>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Latest rescues"
            icon={<Truck className="size-4 text-berry-500" aria-hidden />}
            action={
              <Link href="/rescues" className="inline-flex items-center gap-1 text-xs font-semibold text-berry-600">
                All rescues <ArrowRight className="size-3" />
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {rescues.map((r) => (
              <li key={r.rescue_id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{r.partner}</span>
                  <span className="block truncate text-xs text-muted">{r.items.map((i) => i.name).join(", ")}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold">{formatPounds(r.total_lbs)}</span>
                  <span className="text-xs text-muted">{formatDate(r.date, { weekday: false, year: false })}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <QuickLink href="/check-in" icon={<Users className="size-5" />} title="Check in a neighbor" />
        <QuickLink href="/rescues" icon={<Truck className="size-5" />} title="Log a rescue" />
        <QuickLink href="/volunteers" icon={<Clock className="size-5" />} title="Log volunteer hours" />
      </div>
    </div>
  );
}

function QuickLink({ href, icon, title }: { href: string; icon: React.ReactNode; title: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-line bg-paper p-4 shadow-card transition hover:border-berry-100 hover:bg-berry-50">
      <span className="grid size-10 place-items-center rounded-xl bg-berry-50 text-berry-500 group-hover:bg-white">{icon}</span>
      <span className="flex-1 font-semibold">{title}</span>
      <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-berry-500" />
    </Link>
  );
}
