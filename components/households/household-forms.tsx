"use client";
// Forms for the Households page: enroll a new household, and the detail
// panel with renew / edit contact / proxies / cultural preferences.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarX,
  ClipboardList,
  Globe2,
  History,
  Loader2,
  Phone,
  ShieldAlert,
  Trash2,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import {
  addProxyAction,
  createHouseholdAction,
  removeProxyAction,
  renewEnrollmentAction,
  setCulturesAction,
  updateNeighborAction,
} from "@/app/actions";
import type { Culture, HouseholdDetail } from "@/lib/data/households";
import type { ActionResult } from "@/lib/types";
import { ActionForm, Checkbox, Field, FormMessage, Input } from "@/components/form";
import { Badge, Card, CardHeader } from "@/components/ui";
import { cn, formatDate, fullName, initials, isMinnesotaZip } from "@/lib/format";

/* ---------------------------- shared pieces ---------------------------- */

/** Children / adults / seniors inputs with a live total and ZIP check. */
function HouseholdSizeFields({
  defaults,
}: {
  defaults?: { num_children: number | null; num_adults: number | null; num_seniors: number | null; zipcode: string | null };
}) {
  const [sizes, setSizes] = useState({
    c: defaults?.num_children ?? 0,
    a: defaults?.num_adults ?? 1,
    s: defaults?.num_seniors ?? 0,
  });
  const [zip, setZip] = useState(defaults?.zipcode ?? "");
  const total = (sizes.c || 0) + (sizes.a || 0) + (sizes.s || 0);
  const mn = zip.length === 5 ? isMinnesotaZip(zip) : null;

  const num = (key: "c" | "a" | "s", name: string, label: string) => (
    <Field label={label}>
      <Input
        type="number"
        name={name}
        min={0}
        max={30}
        required
        value={Number.isNaN(sizes[key]) ? "" : sizes[key]}
        onChange={(e) => setSizes({ ...sizes, [key]: e.target.valueAsNumber })}
      />
    </Field>
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {num("c", "num_children", "Children (0–17)")}
      {num("a", "num_adults", "Adults (18–64)")}
      {num("s", "num_seniors", "Seniors (65+)")}
      <div>
        <span className="mb-1.5 block text-xs font-semibold">Total</span>
        <div className="grid h-[42px] place-items-center rounded-xl bg-leaf-500 text-lg font-bold text-white">{total}</div>
      </div>
      <Field
        label="ZIP code"
        hint={mn === true ? "✓ Minnesota" : mn === false ? "Outside Minnesota" : "Optional"}
      >
        <Input
          name="zipcode"
          inputMode="numeric"
          maxLength={5}
          pattern="\d{5}"
          placeholder="55105"
          value={zip}
          onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
        />
      </Field>
    </div>
  );
}

function CultureChecks({ cultures, selected = [] }: { cultures: Culture[]; selected?: number[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {cultures.map((c) => (
        <Checkbox
          key={c.culture_id}
          name="culture"
          value={c.culture_id}
          label={c.name}
          defaultChecked={selected.includes(c.culture_id)}
        />
      ))}
    </div>
  );
}

/* --------------------------- new household ---------------------------- */

export function NewHouseholdForm({ cultures }: { cultures: Culture[] }) {
  return (
    <Card className="animate-rise">
      <CardHeader title="Enroll a new household" icon={<UserRoundPlus className="size-4 text-berry-500" aria-hidden />} />
      <ActionForm action={createHouseholdAction} submitLabel="Enroll household" className="p-5">
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-semibold">Contact</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="First name">
              <Input name="fname" required maxLength={60} autoComplete="off" />
            </Field>
            <Field label="Last name">
              <Input name="lname" maxLength={60} autoComplete="off" />
            </Field>
            <Field label="Phone" hint="Used to find the household at check-in">
              <Input name="phone_no" required inputMode="tel" placeholder="651-555-0123" />
            </Field>
          </div>
          <Checkbox name="immunocomp" label="Someone in the household is immunocompromised" />
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Household size</legend>
          <HouseholdSizeFields />
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Cultural food preferences</legend>
          <CultureChecks cultures={cultures} />
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">
            Proxies <span className="font-normal text-muted">(optional, people who may pick up)</span>
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="grid grid-cols-2 gap-2">
                <Input name={`proxy_fname_${i}`} placeholder="First name" aria-label={`Proxy ${i + 1} first name`} />
                <Input name={`proxy_lname_${i}`} placeholder="Last name" aria-label={`Proxy ${i + 1} last name`} />
              </div>
            ))}
          </div>
        </fieldset>
        <p className="text-xs text-muted">The enrollment is dated today and is valid for one year.</p>
      </ActionForm>
    </Card>
  );
}

/* --------------------------- detail panel ----------------------------- */

export function HouseholdDetailPanel({ household: h, cultures }: { household: HouseholdDetail; cultures: Culture[] }) {
  const latest = h.enrollments[0];
  return (
    <div className="animate-rise space-y-5">
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-leaf-100 text-xl font-semibold text-leaf-700">
            {initials(h.fname, h.lname)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-semibold tracking-tight">{fullName(h.fname, h.lname)}</h2>
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span className="inline-flex items-center gap-1">
                <Phone className="size-3.5" aria-hidden /> {h.phone_no}
              </span>
              <span>Household #{h.household_id}</span>
              <span>{h.visits.length} visits</span>
            </p>
          </div>
          {h.immunocomp && (
            <Badge tone="amber">
              <ShieldAlert className="size-3.5" aria-hidden /> Immunocompromised
            </Badge>
          )}
        </div>
        <div
          className={cn(
            "mt-5 flex items-center gap-3 rounded-2xl border p-4",
            latest?.is_current ? "border-leaf-100 bg-leaf-50 text-leaf-900" : "border-berry-100 bg-berry-50 text-berry-700",
          )}
        >
          {latest?.is_current ? <CalendarCheck className="size-6 text-leaf-600" /> : <CalendarX className="size-6 text-berry-500" />}
          <div>
            <p className="font-semibold">
              {!latest ? "Not enrolled" : latest.is_current ? "Enrollment current" : "Enrollment expired"}
            </p>
            {latest && (
              <p className="text-sm opacity-80">
                {latest.is_current ? "Valid until" : "Expired"} {formatDate(latest.expires_on)}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Renew */}
      <Card>
        <CardHeader
          title={latest?.is_current ? "Update enrollment" : "Renew enrollment"}
          icon={<ClipboardList className="size-4 text-berry-500" aria-hidden />}
          action={<span className="text-xs text-muted">Creates a new enrollment dated today</span>}
        />
        <ActionForm action={renewEnrollmentAction} submitLabel="Save enrollment" resetOnSuccess={false} className="p-5">
          <input type="hidden" name="household_id" value={h.household_id} />
          <HouseholdSizeFields defaults={latest} />
        </ActionForm>
        {h.enrollments.length > 0 && (
          <div className="overflow-x-auto border-t border-line">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Enrolled</th>
                  <th className="px-3 py-2.5 font-medium">Children</th>
                  <th className="px-3 py-2.5 font-medium">Adults</th>
                  <th className="px-3 py-2.5 font-medium">Seniors</th>
                  <th className="px-3 py-2.5 font-medium">Total</th>
                  <th className="px-3 py-2.5 font-medium">ZIP</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {h.enrollments.map((e) => (
                  <tr key={e.enroll_id}>
                    <td className="px-5 py-2.5">{formatDate(e.date, { weekday: false })}</td>
                    <td className="px-3 py-2.5">{e.num_children ?? "–"}</td>
                    <td className="px-3 py-2.5">{e.num_adults ?? "–"}</td>
                    <td className="px-3 py-2.5">{e.num_seniors ?? "–"}</td>
                    <td className="px-3 py-2.5 font-semibold">{e.total_num_people ?? "–"}</td>
                    <td className="px-3 py-2.5">{e.zipcode ?? "–"}</td>
                    <td className="px-5 py-2.5">
                      {e === latest ? (
                        <Badge tone={e.is_current ? "green" : "red"}>{e.is_current ? "Current" : "Expired"}</Badge>
                      ) : (
                        <Badge>Previous</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Contact */}
        <Card>
          <CardHeader title="Contact details" icon={<Phone className="size-4 text-berry-500" aria-hidden />} />
          <ActionForm action={updateNeighborAction} submitLabel="Save" resetOnSuccess={false} className="p-5">
            <input type="hidden" name="household_id" value={h.household_id} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name">
                <Input name="fname" defaultValue={h.fname} required />
              </Field>
              <Field label="Last name">
                <Input name="lname" defaultValue={h.lname ?? ""} />
              </Field>
            </div>
            <Field label="Phone">
              <Input name="phone_no" defaultValue={h.phone_no} required inputMode="tel" />
            </Field>
            <Checkbox name="immunocomp" label="Immunocompromised" defaultChecked={!!h.immunocomp} />
          </ActionForm>
        </Card>

        {/* Cultures */}
        <Card>
          <CardHeader title="Cultural food preferences" icon={<Globe2 className="size-4 text-berry-500" aria-hidden />} />
          <ActionForm action={setCulturesAction} submitLabel="Save" resetOnSuccess={false} className="p-5">
            <input type="hidden" name="household_id" value={h.household_id} />
            <CultureChecks cultures={cultures} selected={h.cultureIds} />
          </ActionForm>
        </Card>

        {/* Proxies */}
        <Card>
          <CardHeader title="Approved proxies" icon={<UserRound className="size-4 text-berry-500" aria-hidden />} />
          <ProxyList householdId={h.household_id} proxies={h.proxies} />
          <ActionForm action={addProxyAction} submitLabel="Add proxy" className="border-t border-line p-5">
            <input type="hidden" name="household_id" value={h.household_id} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name">
                <Input name="fname" required />
              </Field>
              <Field label="Last name">
                <Input name="lname" required />
              </Field>
            </div>
          </ActionForm>
        </Card>

        {/* Visits */}
        <Card>
          <CardHeader
            title="Visit history"
            icon={<History className="size-4 text-berry-500" aria-hidden />}
            action={<span className="text-xs text-muted">{h.visits.length} total</span>}
          />
          {h.visits.length ? (
            <ul className="flex flex-wrap gap-2 p-5">
              {h.visits.map((v) => (
                <li key={v.date}>
                  <Badge tone={v.first_sign_in ? "blue" : "neutral"}>
                    {formatDate(v.date, { weekday: false })}
                    {v.first_sign_in ? " · first" : ""}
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

function ProxyList({ householdId, proxies }: { householdId: number; proxies: { fname: string; lname: string }[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);

  function remove(fname: string, lname: string) {
    if (!window.confirm(`Remove ${fname} ${lname} as a proxy?`)) return;
    setBusy(`${fname} ${lname}`);
    startTransition(async () => {
      setResult(await removeProxyAction(householdId, fname, lname));
      setBusy(null);
      router.refresh();
    });
  }

  if (!proxies.length) return <p className="px-5 pt-5 text-sm text-muted">No proxies. Only the household may pick up.</p>;
  return (
    <div>
      <ul className="divide-y divide-line">
        {proxies.map((p) => {
          const name = `${p.fname} ${p.lname}`;
          return (
            <li key={name} className="flex items-center gap-3 px-5 py-2.5 text-sm">
              <span className="grid size-8 place-items-center rounded-full bg-cream text-xs font-semibold text-muted">
                {initials(p.fname, p.lname)}
              </span>
              <span className="flex-1">{name}</span>
              <button
                type="button"
                onClick={() => remove(p.fname, p.lname)}
                disabled={pending}
                className="rounded-lg p-1.5 text-muted hover:bg-berry-50 hover:text-berry-600"
                aria-label={`Remove ${name}`}
              >
                {busy === name ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              </button>
            </li>
          );
        })}
      </ul>
      {result && (
        <div className="px-5 pb-3">
          <FormMessage result={result} />
        </div>
      )}
    </div>
  );
}
