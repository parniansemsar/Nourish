// Server component: households that have checked in this week.
// It reads the database on every request, so the page wraps it in <Suspense>.
import { connection } from "next/server";
import { CalendarDays, Sparkles } from "lucide-react";
import { getSignInsThisWeek } from "@/lib/data/check-in";
import { formatDate, fullName, initials } from "@/lib/format";
import { Badge, Card, CardHeader } from "@/components/ui";

export async function ThisWeek() {
  await connection(); // always fetch fresh data, never prerender
  const { weekStart, today, signIns } = await getSignInsThisWeek();
  const people = signIns.reduce((sum, s) => sum + (s.total_num_people ?? 0), 0);

  return (
    <Card>
      <CardHeader title="This week" icon={<CalendarDays className="size-4 text-leaf-600" aria-hidden />} />
      <div className="grid grid-cols-2 gap-px border-b border-line bg-line">
        <div className="bg-paper px-5 py-4">
          <p className="text-3xl font-semibold">{signIns.length}</p>
          <p className="text-xs text-muted">households served</p>
        </div>
        <div className="bg-paper px-5 py-4">
          <p className="text-3xl font-semibold">{people}</p>
          <p className="text-xs text-muted">people fed</p>
        </div>
      </div>
      <p className="px-5 pt-4 text-xs text-muted">
        Week of {formatDate(weekStart, { year: false })} · Today is {formatDate(today, { year: false })}
      </p>
      {signIns.length ? (
        <ul className="divide-y divide-line">
          {signIns.map((s) => (
            <li key={`${s.household_id}-${s.date}`} className="flex items-center gap-3 px-5 py-3 text-sm">
              <span className="grid size-8 place-items-center rounded-full bg-leaf-50 text-xs font-semibold text-leaf-700">
                {initials(s.fname, s.lname)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{fullName(s.fname, s.lname)}</span>
                <span className="text-xs text-muted">
                  {s.date === today ? "Today" : formatDate(s.date, { year: false })}
                  {s.total_num_people ? ` · ${s.total_num_people} people` : ""}
                </span>
              </span>
              {s.first_sign_in && (
                <Badge tone="blue">
                  <Sparkles className="size-3" aria-hidden /> First
                </Badge>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-6 text-sm text-muted">No check-ins yet this week.</p>
      )}
    </Card>
  );
}

export function ThisWeekSkeleton() {
  return (
    <Card className="animate-pulse p-5">
      <div className="h-4 w-24 rounded bg-cream" />
      <div className="mt-5 h-16 rounded-xl bg-cream" />
      <div className="mt-4 space-y-3">
        <div className="h-8 rounded bg-cream" />
        <div className="h-8 rounded bg-cream" />
      </div>
    </Card>
  );
}
