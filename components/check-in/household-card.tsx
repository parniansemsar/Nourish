"use client";
import Link from "next/link";
// Shows one household's status and lets the volunteer record the visit.
import {
  CalendarCheck,
  CalendarX,
  CheckCircle2,
  Clock,
  Globe2,
  History,
  Leaf,
  Loader2,
  MapPin,
  Phone,
  ShieldAlert,
  Sparkles,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";
import type { ActionResult, CheckInDetails } from "@/lib/types";
import { cn, formatDate, formatPounds, fullName, initials, isMinnesotaZip } from "@/lib/format";
import { Badge, Button, Card, CardHeader } from "@/components/ui";

type Props = {
  details: CheckInDetails;
  onCheckIn: () => void;
  checkingIn: boolean;
  result: ActionResult | null;
};

export function HouseholdCard({ details, onCheckIn, checkingIn, result }: Props) {
  const { enrollment } = details;
  const mn = isMinnesotaZip(enrollment?.zipcode ?? null);

  return (
    <div className="animate-rise space-y-5">
      {/* Identity */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-leaf-100 text-xl font-semibold text-leaf-700">
            {initials(details.fname, details.lname)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              {fullName(details.fname, details.lname)}
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span className="inline-flex items-center gap-1">
                <Phone className="size-3.5" aria-hidden /> {details.phone_no}
              </span>
              <span>Household #{details.household_id}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {details.immunocomp && (
              <Badge tone="amber">
                <ShieldAlert className="size-3.5" aria-hidden /> Immunocompromised
              </Badge>
            )}
            {mn === true && (
              <Badge tone="green">
                <MapPin className="size-3.5" aria-hidden /> MN · {enrollment?.zipcode}
              </Badge>
            )}
            {mn === false && (
              <Badge tone="blue">
                <MapPin className="size-3.5" aria-hidden /> Outside MN · {enrollment?.zipcode}
              </Badge>
            )}
            {details.isFirstVisit && details.eligibility.status === "eligible" && (
              <Badge tone="blue">
                <Sparkles className="size-3.5" aria-hidden /> First visit
              </Badge>
            )}
          </div>
        </div>

        <StatusBanner details={details} onCheckIn={onCheckIn} checkingIn={checkingIn} />

        {result && (
          <p
            role="status"
            className={cn(
              "animate-rise mt-3 flex items-center gap-2 text-sm font-medium",
              result.ok ? "text-leaf-700" : "text-berry-700",
            )}
          >
            {result.ok ? <CheckCircle2 className="size-4" aria-hidden /> : <XCircle className="size-4" aria-hidden />}
            {result.message}
          </p>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Household size from the latest enrollment */}
        <Card>
          <CardHeader title="Household" icon={<Users className="size-4 text-leaf-600" aria-hidden />} />
          {enrollment ? (
            <div className="p-5">
              <dl className="grid grid-cols-4 gap-2 text-center">
                <Stat label="Children" value={enrollment.num_children} />
                <Stat label="Adults" value={enrollment.num_adults} />
                <Stat label="Seniors" value={enrollment.num_seniors} />
                <Stat label="Total" value={enrollment.total_num_people} strong />
              </dl>
              <p className="mt-4 text-sm text-muted">
                Enrolled {formatDate(enrollment.date)}
                {enrollment.zipcode ? ` · ZIP ${enrollment.zipcode}` : " · No ZIP given"}
              </p>
            </div>
          ) : (
            <p className="p-5 text-sm text-muted">No enrollment on file.</p>
          )}
        </Card>

        {/* Proxies */}
        <Card>
          <CardHeader
            title="Approved proxies"
            icon={<UserRound className="size-4 text-leaf-600" aria-hidden />}
            action={<span className="text-xs text-muted">Can pick up food</span>}
          />
          {details.proxies.length ? (
            <ul className="divide-y divide-line">
              {details.proxies.map((p) => (
                <li key={`${p.fname}-${p.lname}`} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="grid size-8 place-items-center rounded-full bg-cream text-xs font-semibold text-muted">
                    {initials(p.fname, p.lname)}
                  </span>
                  {fullName(p.fname, p.lname)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted">No proxies. Only the household may pick up.</p>
          )}
        </Card>

        {/* Cultural preferences with what is in stock */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Cultural food preferences"
            icon={<Globe2 className="size-4 text-leaf-600" aria-hidden />}
            action={<span className="text-xs text-muted">Current stock in pounds</span>}
          />
          {details.cultures.length ? (
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              {details.cultures.map((c) => (
                <div key={c.culture_id}>
                  <h3 className="mb-2 text-sm font-semibold">{c.name}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {c.foods.map((f) => {
                      const inStock = f.pounds_in_stock > 0;
                      return (
                        <li
                          key={f.food_id}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm",
                            inStock ? "border-leaf-100 bg-leaf-50 text-leaf-900" : "border-line text-muted line-through",
                          )}
                          title={inStock ? undefined : "Out of stock"}
                        >
                          {f.is_organic && <Leaf className="size-3.5 text-leaf-500" aria-label="Organic" />}
                          {f.name}
                          <span className={cn("text-xs", inStock ? "text-leaf-600" : "")}>
                            {inStock ? formatPounds(f.pounds_in_stock) : "0 lb"}
                          </span>
                        </li>
                      );
                    })}
                    {c.foods.length === 0 && <li className="text-sm text-muted">No foods linked yet.</li>}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-muted">No cultural preferences recorded.</p>
          )}
        </Card>

        {/* Visit history */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent visits"
            icon={<History className="size-4 text-leaf-600" aria-hidden />}
            action={<span className="text-xs text-muted">{details.totalVisits} total</span>}
          />
          {details.recentVisits.length ? (
            <ul className="flex flex-wrap gap-2 p-5">
              {details.recentVisits.map((d) => (
                <li key={d}>
                  <Badge tone={d === details.today ? "green" : "neutral"}>
                    {d === details.today ? "Today" : formatDate(d)}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted">No visits yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

/** The big coloured line that tells the volunteer what to do. */
function StatusBanner({ details, onCheckIn, checkingIn }: Omit<Props, "result">) {
  const e = details.eligibility;

  const config = {
    eligible: {
      tone: "border-leaf-100 bg-leaf-50 text-leaf-900",
      icon: <CalendarCheck className="size-6 text-leaf-600" aria-hidden />,
      title: "Eligible to visit today",
      detail: e.status === "eligible" ? `Enrollment valid until ${formatDate(e.expiresOn)}` : "",
    },
    visited_this_week: {
      tone: "border-sun-100 bg-sun-50 text-sun-700",
      icon: <Clock className="size-6 text-sun-500" aria-hidden />,
      title:
        e.status === "visited_this_week" && e.lastVisit === details.today
          ? "Checked in today"
          : "Already visited this week",
      detail:
        e.status === "visited_this_week"
          ? `Last visit ${formatDate(e.lastVisit)} · households may visit once a week`
          : "",
    },
    expired: {
      tone: "border-berry-100 bg-berry-50 text-berry-700",
      icon: <CalendarX className="size-6 text-berry-500" aria-hidden />,
      title: "Enrollment expired",
      detail:
        e.status === "expired"
          ? `Expired ${formatDate(e.expiredOn)} · the household must re-enroll before visiting`
          : "",
    },
    not_enrolled: {
      tone: "border-berry-100 bg-berry-50 text-berry-700",
      icon: <CalendarX className="size-6 text-berry-500" aria-hidden />,
      title: "Not enrolled",
      detail: "The household must complete an enrollment form before visiting",
    },
  }[e.status];

  return (
    <div className={cn("mt-5 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center", config.tone)}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
      {config.icon}
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{config.title}</p>
        <p className="text-sm opacity-80">{config.detail}</p>
      </div>
      </div>
      {(e.status === "expired" || e.status === "not_enrolled") && (
        <Link
          href={`/households?id=${details.household_id}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-berry-500 px-6 py-3 text-sm font-semibold tracking-wide text-white uppercase shadow-sm hover:bg-berry-600 sm:w-auto"
        >
          Renew enrollment
        </Link>
      )}
      {e.status === "eligible" && (
        <Button onClick={onCheckIn} disabled={checkingIn} className="w-full sm:w-auto sm:min-w-36">
          {checkingIn ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CheckCircle2 className="size-4" aria-hidden />}
          {checkingIn ? "Saving…" : "Check in"}
        </Button>
      )}
    </div>
  );
}

function Stat({ label, value, strong }: { label: string; value: number | null; strong?: boolean }) {
  return (
    <div className={cn("rounded-xl py-3", strong ? "bg-leaf-600 text-white" : "bg-cream")}>
      <dd className="text-2xl font-semibold">{value ?? "–"}</dd>
      <dt className={cn("text-xs", strong ? "text-white/80" : "text-muted")}>{label}</dt>
    </div>
  );
}
