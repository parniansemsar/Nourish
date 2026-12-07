import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Plus, Search, ShieldAlert } from "lucide-react";
import { getHousehold, listCultures, listHouseholds } from "@/lib/data/households";
import { Badge, Card, EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { cn, formatDate, fullName, initials } from "@/lib/format";
import { HouseholdDetailPanel, NewHouseholdForm } from "@/components/households/household-forms";

export const metadata: Metadata = { title: "Households" };

export default function HouseholdsPage({ searchParams }: PageProps<"/households">) {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Enrollment · Fighting Hunger. Feeding Hope." title="Households">
        Enroll new households, renew yearly enrollments and keep contact details current.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <HouseholdsView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function HouseholdsView({ searchParams }: { searchParams: PageProps<"/households">["searchParams"] }) {
  await connection();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const selectedId = Number(params.id) || null;
  const isNew = params.new === "1";

  const [households, cultures, detail] = await Promise.all([
    listHouseholds(q),
    listCultures(),
    selectedId ? getHousehold(selectedId) : Promise.resolve(null),
  ]);
  const current = households.filter((h) => h.is_current).length;

  const link = (extra: Record<string, string>) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    for (const [k, v] of Object.entries(extra)) sp.set(k, v);
    return `/households?${sp.toString()}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
      {/* List */}
      <Card className="overflow-hidden lg:sticky lg:top-6 lg:self-start">
        <div className="space-y-3 border-b border-line p-4">
          <form className="relative" action="/households">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              name="q"
              defaultValue={q}
              type="search"
              placeholder="Search name or phone"
              aria-label="Search households"
              className="w-full rounded-xl border border-line bg-paper py-2.5 pr-3 pl-10 text-sm focus:border-berry-500 focus:ring-4 focus:ring-berry-100 focus:outline-none"
            />
          </form>
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              {households.length} households · {current} enrolled
            </span>
            <Link
              href={link({ new: "1" })}
              className="inline-flex items-center gap-1 rounded-full bg-berry-500 px-3 py-1.5 font-semibold text-white hover:bg-berry-600"
            >
              <Plus className="size-3.5" aria-hidden /> New
            </Link>
          </div>
        </div>
        <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
          {households.map((h) => (
            <li key={h.household_id}>
              <Link
                href={link({ id: String(h.household_id) })}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-cream",
                  selectedId === h.household_id && "bg-berry-50 hover:bg-berry-50",
                )}
                aria-current={selectedId === h.household_id ? "true" : undefined}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-leaf-100 text-xs font-semibold text-leaf-700">
                  {initials(h.fname, h.lname)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 truncate text-sm font-medium">
                    {fullName(h.fname, h.lname)}
                    {h.immunocomp && <ShieldAlert className="size-3.5 text-sun-500" aria-label="Immunocompromised" />}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {h.phone_no} · {h.total_num_people ?? "?"} people
                    {h.last_visit ? ` · last visit ${formatDate(h.last_visit, { weekday: false, year: false })}` : ""}
                  </span>
                </span>
                {h.is_current ? (
                  <Badge tone="green">Enrolled</Badge>
                ) : h.latest_enrollment ? (
                  <Badge tone="red">Expired</Badge>
                ) : (
                  <Badge>None</Badge>
                )}
              </Link>
            </li>
          ))}
          {households.length === 0 && <li className="p-6 text-center text-sm text-muted">No households match “{q}”.</li>}
        </ul>
      </Card>

      {/* Detail / new form */}
      <div className="min-w-0">
        {isNew ? (
          <NewHouseholdForm cultures={cultures} />
        ) : detail ? (
          <HouseholdDetailPanel key={detail.household_id} household={detail} cultures={cultures} />
        ) : (
          <EmptyState title="Select a household">
            Choose a household on the left to see its enrollment history, proxies and visits, or press{" "}
            <span className="font-semibold text-berry-500">New</span> to enroll one.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
