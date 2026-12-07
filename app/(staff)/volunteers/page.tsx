import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Clock, HandHeart, Mail, Phone, Trophy, UserPlus } from "lucide-react";
import { listVolunteers, recentVolunteerVisits } from "@/lib/data/operations";
import { query, TODAY_SQL } from "@/lib/db";
import { Card, CardHeader, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { formatDate, fullName, initials } from "@/lib/format";
import { AddVolunteerForm, LogHoursForm } from "@/components/forms/volunteer-forms";

export const metadata: Metadata = { title: "Volunteers" };

export default function VolunteersPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="People power · Fighting Hunger. Feeding Hope." title="Volunteers">
        Volunteers sign in with their phone number and log the hours they worked.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <VolunteersView />
      </Suspense>
    </div>
  );
}

async function VolunteersView() {
  await connection();
  const [volunteers, recent, [{ today }]] = await Promise.all([
    listVolunteers(),
    recentVolunteerVisits(),
    query<{ today: string }>(`SELECT ${TODAY_SQL}::text AS today`),
  ]);
  const totalHours = volunteers.reduce((s, v) => s + v.total_hours, 0);
  const hours30 = volunteers.reduce((s, v) => s + v.hours_30d, 0);
  const maxHours = Math.max(1, ...volunteers.map((v) => v.total_hours));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Volunteers" value={volunteers.length} icon={<HandHeart className="size-4.5" />} tone="pink" />
        <StatTile label="Hours, all time" value={round(totalHours)} icon={<Clock className="size-4.5" />} tone="green" />
        <StatTile label="Hours, last 30 days" value={round(hours30)} icon={<Clock className="size-4.5" />} tone="orange" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="self-start overflow-hidden">
          <CardHeader title="Directory" icon={<Trophy className="size-4 text-berry-500" aria-hidden />} action={<span className="text-xs text-muted">Sorted by total hours</span>} />
          <ul className="divide-y divide-line">
            {volunteers.map((v, i) => (
              <li key={v.v_id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="w-5 text-center text-sm font-semibold text-muted">{i + 1}</span>
                <span className="grid size-10 place-items-center rounded-full bg-berry-50 text-sm font-semibold text-berry-600">
                  {initials(v.fname, v.lname)}
                </span>
                <div className="min-w-48 flex-1">
                  <p className="font-medium">{fullName(v.fname, v.lname)}</p>
                  <p className="flex flex-wrap gap-x-3 text-xs text-muted">
                    {v.phone_num && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" aria-hidden /> {v.phone_num}
                      </span>
                    )}
                    {v.email && (
                      <a href={`mailto:${v.email}`} className="inline-flex items-center gap-1 hover:text-berry-600">
                        <Mail className="size-3" aria-hidden /> {v.email}
                      </a>
                    )}
                  </p>
                </div>
                <div className="w-full sm:w-48">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">{round(v.total_hours)} h</span>
                    <span className="text-muted">
                      {v.visits} {v.visits === 1 ? "shift" : "shifts"}{v.last_visit ? ` · last ${formatDate(v.last_visit, { weekday: false, year: false })}` : ""}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream">
                    <div className="h-full rounded-full bg-nourish-gradient" style={{ width: `${(v.total_hours / maxHours) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Log volunteer hours" icon={<Clock className="size-4 text-berry-500" aria-hidden />} />
            <LogHoursForm today={today} />
          </Card>
          <Card>
            <CardHeader title="Recent shifts" icon={<HandHeart className="size-4 text-berry-500" aria-hidden />} />
            <ul className="divide-y divide-line text-sm">
              {recent.map((r) => (
                <li key={`${r.v_id}-${r.date}`} className="flex justify-between px-5 py-2.5">
                  <span>{fullName(r.fname, r.lname)}</span>
                  <span className="text-muted">
                    {formatDate(r.date, { weekday: false, year: false })} · {r.hours} h
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Add a volunteer" icon={<UserPlus className="size-4 text-berry-500" aria-hidden />} />
            <AddVolunteerForm />
          </Card>
        </div>
      </div>
    </div>
  );
}

const round = (n: number) => Math.round(n * 10) / 10;
