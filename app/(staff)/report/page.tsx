import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AlertTriangle, ChevronLeft, ChevronRight, Info, Sparkles, Workflow } from "lucide-react";
import { buildWeeklyReport } from "@/lib/agents/weekly-summary";
import { Card, CardHeader, PageHeader, Skeleton, StatTile } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/format";

export const metadata: Metadata = { title: "Weekly report" };

export default function ReportPage({ searchParams }: PageProps<"/report">) {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Rule-based agent · Fighting Hunger. Feeding Hope." title="Weekly report">
        A summary written automatically from this week’s data, ready to paste into a newsletter or email.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Report searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Report({ searchParams }: { searchParams: PageProps<"/report">["searchParams"] }) {
  await connection();
  const params = await searchParams;
  const { report, prevWeek, nextWeek } = await buildWeeklyReport(
    typeof params.week === "string" ? params.week : undefined,
  );
  const f = report.facts;
  const plainText = [report.headline, "", ...report.paragraphs, "", ...report.highlights.map((h) => `• ${h.text}`)].join("\n");

  return (
    <div className="space-y-6">
      {/* Week navigation */}
      <div className="flex items-center justify-between gap-3">
        <Link href={`/report?week=${prevWeek}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold hover:bg-cream">
          <ChevronLeft className="size-4" /> Previous week
        </Link>
        <span className="text-sm text-muted">{f.isCurrentWeek ? "This week" : "Past week"}</span>
        {nextWeek ? (
          <Link href={`/report?week=${nextWeek}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold hover:bg-cream">
            Next week <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span className="w-32" />
        )}
      </div>

      {/* The written report */}
      <Card className="p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">{report.headline}</h2>
          <CopyButton text={plainText} />
        </div>
        <div className="mt-4 space-y-3 text-[15px] leading-relaxed">
          {report.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {report.highlights.length > 0 && (
          <ul className="mt-5 space-y-2">
            {report.highlights.map((h, i) => (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm",
                  h.tone === "good" && "bg-leaf-50 text-leaf-900",
                  h.tone === "watch" && "bg-berry-50 text-berry-700",
                  h.tone === "info" && "bg-sun-50 text-sun-700",
                )}
              >
                {h.tone === "good" ? <Sparkles className="mt-0.5 size-4 shrink-0" /> : h.tone === "watch" ? <AlertTriangle className="mt-0.5 size-4 shrink-0" /> : <Info className="mt-0.5 size-4 shrink-0" />}
                {h.text}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatTile label="Households" value={f.households} sub={`${f.prevHouseholds} the week before`} tone="pink" />
        <StatTile label="People fed" value={f.people} sub={`${f.firstVisits} first-time households`} tone="navy" />
        <StatTile label="Pounds rescued" value={Math.round(f.pounds * 10) / 10} sub={`${f.rescues} rescues`} tone="green" />
        <StatTile label="Volunteer hours" value={Math.round(f.volunteerHours * 10) / 10} sub={`${f.volunteers} volunteers`} tone="orange" />
      </div>

      {/* How the agent works (for the presentation) */}
      <Card>
        <CardHeader title="How this agent works" icon={<Workflow className="size-4 text-berry-500" aria-hidden />} />
        <div className="grid gap-5 p-5 text-sm md:grid-cols-3">
          <div>
            <p className="font-semibold">1. Perceive</p>
            <p className="mt-1 text-muted">Ten SQL queries measure the week: visits, first-time households, donations by partner and food, volunteer hours, stock and renewals.</p>
          </div>
          <div>
            <p className="font-semibold">2. Decide</p>
            <p className="mt-1 text-muted">If-then rules choose what is worth saying, e.g. mention a change only if visits moved ≥ 10% or donations ≥ 25%.</p>
          </div>
          <div>
            <p className="font-semibold">3. Act</p>
            <p className="mt-1 text-muted">Sentence templates turn the chosen facts into readable text. No machine learning and no paid AI service.</p>
          </div>
        </div>
        <div className="border-t border-line px-5 py-3 text-xs text-muted">
          <span className="font-semibold text-ink">Rules that fired this week:</span> {report.rulesFired.join(" · ")}
        </div>
      </Card>
    </div>
  );
}
