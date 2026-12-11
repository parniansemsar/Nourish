"use client";
// Online sign-up, following the MN TEFAP Annual Eligibility Form:
//   1. About you  2. Household (+ income guideline, proxies)
//   3. Preferences (optional)  4. Self-declaration -> saved -> check in now.
import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Minus, Plus, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { renewAction, signupAction, type SignupResult } from "@/app/welcome/signup/actions";
import { kioskCheckInAction } from "@/app/welcome/actions";
import { incomeLimit, PRIVACY_NOTICE, SIGNUP_TEXT, USDA_STATEMENT } from "@/lib/i18n/signup";
import { LOCALES } from "@/lib/i18n/kiosk";
import { cn, isMinnesotaZip } from "@/lib/format";
import { useKioskLanguage } from "./language";

type Culture = { culture_id: number; name: string };
type Proxy = { fname: string; lname: string };

const field =
  "w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-lg placeholder:text-muted/60 focus:border-berry-500 focus:ring-4 focus:ring-berry-100 focus:outline-none";

export function SignupForm({
  cultures,
  renewPhone,
  onExit,
}: {
  cultures: Culture[];
  /** When set, the form renews this household's enrollment instead of creating a new one. */
  renewPhone?: string;
  /** Used instead of the "Back" link when the form is shown inside the check-in screen. */
  onExit?: () => void;
}) {
  const renewing = Boolean(renewPhone);
  const { lang } = useKioskLanguage();
  const t = SIGNUP_TEXT[lang];
  // Dollar amounts always read left to right, even inside Arabic text (\u2066…\u2069 isolates them).
  const money = (n: number) =>
    `\u2066${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)}\u2069`;

  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [phone, setPhone] = useState(renewPhone ?? "");
  const [zip, setZip] = useState("");
  const [counts, setCounts] = useState({ children: 0, adults: 1, seniors: 0 });
  const [proxies, setProxies] = useState<Proxy[]>([]);
  const [cultureIds, setCultureIds] = useState<number[]>([]);
  const [immuno, setImmuno] = useState(false);
  const [declared, setDeclared] = useState([false, false, false, false, false]);
  const [signature, setSignature] = useState("");
  const [result, setResult] = useState<SignupResult | null>(null);
  const [checkedIn, setCheckedIn] = useState<boolean | null>(null);
  const [pending, startTransition] = useTransition();

  const total = counts.children + counts.adults + counts.seniors;
  const digits = phone.replace(/\D/g, "");

  /** Check the current step before moving on (the server checks everything again). */
  function validate(s: number): string | null {
    if (s === 0) {
      if (!fname.trim()) return t.errors.name;
      if (digits.length !== 10) return t.errors.phone;
      if (zip && !/^\d{5}$/.test(zip)) return t.errors.zip;
    }
    if (s === 1 && total === 0) return t.errors.people;
    if (s === 3 && declared.includes(false)) return t.errors.declare;
    return null;
  }

  function next() {
    const problem = validate(step);
    setError(problem);
    if (!problem) setStep(step + 1);
  }

  function submit() {
    const problem = validate(3);
    setError(problem);
    if (problem) return;
    startTransition(async () => {
      const r = await (renewing ? renewAction : signupAction)({
        fname,
        lname,
        phone: digits,
        zipcode: zip,
        num_children: counts.children,
        num_adults: counts.adults,
        num_seniors: counts.seniors,
        proxies,
        cultureIds,
        immunocomp: immuno,
        declarations: declared as true[],
      });
      if (r.ok) setResult(r);
      else {
        setError(t.errors[r.code]);
        if (["name", "phone", "zip", "phone_taken", "name_mismatch"].includes(r.code)) setStep(0);
      }
    });
  }

  function checkInNow() {
    if (!result?.ok) return;
    startTransition(async () => {
      const r = await kioskCheckInAction(result.phone);
      setCheckedIn(r.ok);
    });
  }

  /* ------------------------------ success ------------------------------ */
  if (result?.ok) {
    return (
      <div lang={lang} className="animate-rise mx-auto mt-4 w-full max-w-xl rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto size-16 text-leaf-500" />
        <h1 className="font-hand mt-3 text-5xl font-bold tracking-wide uppercase">{renewing ? t.renewDoneTitle(result.name) : t.doneTitle(result.name)}</h1>
        {checkedIn ? (
          <p className="mt-2 text-lg text-leaf-700">{t.checkedIn}</p>
        ) : (
          <>
            <p className="mt-2 text-lg text-muted">{t.doneText}</p>
            <button
              type="button"
              onClick={checkInNow}
              disabled={pending}
              className="mt-6 rounded-full bg-berry-500 px-10 py-4 text-lg font-semibold tracking-wide text-white uppercase shadow-lg hover:bg-berry-600 disabled:opacity-60"
            >
              {pending ? t.checkingIn : t.checkInNow}
            </button>
          </>
        )}
        <Link href="/welcome" className="mt-6 block text-sm font-semibold text-muted hover:text-ink">
          {t.finish}
        </Link>
      </div>
    );
  }

  /* ------------------------------- wizard ------------------------------ */
  return (
    <div lang={lang} className="mx-auto w-full max-w-2xl">
      {onExit ? (
        <button type="button" onClick={onExit} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-berry-600">
          <ArrowLeft className="size-4 rtl:rotate-180" /> {t.back}
        </button>
      ) : (
      <Link href="/welcome" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-berry-600">
        <ArrowLeft className="size-4 rtl:rotate-180" /> {t.back}
      </Link>
      )}
      <h1 className="font-hand text-center text-5xl font-bold tracking-wide uppercase sm:text-6xl">{renewing ? t.renewTitle : t.title}</h1>
      <p className="mt-1 text-center text-muted">{renewing ? t.renewIntro : t.intro}</p>

      {/* progress */}
      <ol className="mx-auto mt-6 mb-5 flex max-w-lg items-center justify-between gap-2" aria-label="Steps">
        {t.steps.map((label, i) => (
          <li key={label} className="flex flex-1 flex-col items-center gap-1.5" aria-current={i === step ? "step" : undefined}>
            <span
              className={cn(
                "grid size-8 place-items-center rounded-full text-sm font-bold",
                i < step ? "bg-leaf-500 text-white" : i === step ? "bg-berry-500 text-white" : "bg-line text-muted",
              )}
            >
              {i + 1}
            </span>
            <span className={cn("text-xs", i === step ? "font-semibold text-ink" : "text-muted")}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="animate-rise rounded-[2rem] border border-line bg-paper p-6 shadow-card sm:p-8" key={step}>
        {step === 0 && (
          <div className="space-y-4">
            <p className="flex items-start gap-2 rounded-2xl bg-leaf-50 p-3.5 text-sm text-leaf-900">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" /> {t.noIdNeeded}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Label text={t.firstName}>
                <input className={field} value={fname} onChange={(e) => setFname(e.target.value)} autoComplete="given-name" maxLength={60} />
              </Label>
              <Label text={t.lastName}>
                <input className={field} value={lname} onChange={(e) => setLname(e.target.value)} autoComplete="family-name" maxLength={60} />
              </Label>
            </div>
            <Label text={t.phone} hint={t.phoneHint}>
              <input dir="ltr" className={cn(field, renewing && "bg-cream text-muted")} value={phone} readOnly={renewing} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="651-555-0123" />
            </Label>
            <Label text={`${t.zip} (${t.optional})`} hint={zip.length === 5 ? (isMinnesotaZip(zip) ? "✓ Minnesota" : "") : undefined}>
              <input dir="ltr" className={cn(field, "max-w-40")} value={zip} onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))} inputMode="numeric" autoComplete="postal-code" placeholder="55105" />
            </Label>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <Counter label={t.children} value={counts.children} onChange={(v) => setCounts({ ...counts, children: v })} />
              <Counter label={t.adults} value={counts.adults} onChange={(v) => setCounts({ ...counts, adults: v })} />
              <Counter label={t.seniors} value={counts.seniors} onChange={(v) => setCounts({ ...counts, seniors: v })} />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-leaf-500 px-5 py-3 text-white">
              <span className="font-semibold">{t.total}</span>
              <span className="text-3xl font-bold">{total}</span>
            </div>
            {total > 0 && (
              <div className="rounded-2xl border border-line p-4">
                <p className="text-sm font-semibold">{t.incomeTitle}</p>
                <p className="mt-1 text-lg">{t.incomeLine(total, money(incomeLimit(total)))}</p>
                <p className="mt-1 text-sm text-muted">{t.incomeNote}</p>
              </div>
            )}
            <div>
              <p className="font-semibold">
                {t.proxiesTitle} <span className="text-sm font-normal text-muted">({t.optional})</span>
              </p>
              <p className="text-sm text-muted">{t.proxiesHint}</p>
              <ul className="mt-3 space-y-2">
                {proxies.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <input className={field} placeholder={t.proxyFirst} aria-label={t.proxyFirst} value={p.fname} onChange={(e) => setProxies(proxies.map((x, k) => (k === i ? { ...x, fname: e.target.value } : x)))} />
                    <input className={field} placeholder={t.proxyLast} aria-label={t.proxyLast} value={p.lname} onChange={(e) => setProxies(proxies.map((x, k) => (k === i ? { ...x, lname: e.target.value } : x)))} />
                    <button type="button" onClick={() => setProxies(proxies.filter((_, k) => k !== i))} className="rounded-xl px-3 text-muted hover:bg-berry-50 hover:text-berry-600" aria-label="Remove">
                      <Trash2 className="size-5" />
                    </button>
                  </li>
                ))}
              </ul>
              {proxies.length < 4 && (
                <button type="button" onClick={() => setProxies([...proxies, { fname: "", lname: "" }])} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-berry-600 hover:text-berry-700">
                  <UserPlus className="size-4" /> {t.addProxy}
                </button>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="font-semibold">
                {t.prefsTitle} <span className="text-sm font-normal text-muted">({t.optional})</span>
              </p>
              <p className="text-sm text-muted">{t.prefsHint}</p>
              <div className="mt-3 flex flex-wrap gap-2" lang="en">
                {cultures.map((c) => {
                  const on = cultureIds.includes(c.culture_id);
                  return (
                    <button
                      key={c.culture_id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setCultureIds(on ? cultureIds.filter((x) => x !== c.culture_id) : [...cultureIds, c.culture_id])}
                      className={cn("rounded-full border-2 px-4 py-2 font-medium transition", on ? "border-leaf-500 bg-leaf-500 text-white" : "border-line hover:border-leaf-500")}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4">
              <input type="checkbox" checked={immuno} onChange={(e) => setImmuno(e.target.checked)} className="mt-1 size-5 accent-berry-500" />
              <span>
                {t.immuno} <span className="text-sm text-muted">({t.optional})</span>
              </span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <p className="text-lg font-semibold">{t.declareTitle}</p>
              <p className="text-sm text-muted">{t.declareIntro}</p>
            </div>
            <ul className="space-y-2">
              {t.declarations.map((text, i) => (
                <li key={i}>
                  <label className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition", declared[i] ? "border-leaf-500 bg-leaf-50" : "border-line")}>
                    <input type="checkbox" checked={declared[i]} onChange={(e) => { setError(null); setDeclared(declared.map((v, k) => (k === i ? e.target.checked : v))); }} className="mt-1 size-5 accent-leaf-500" />
                    <span>{text}</span>
                  </label>
                </li>
              ))}
            </ul>
            <Notice title={t.readUsda} text={USDA_STATEMENT} note={t.legalLanguageNote} />
            <Notice title={t.readPrivacy} text={PRIVACY_NOTICE} note={t.legalLanguageNote} />
            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <Label text={`${t.signature} (${t.optional})`}>
                <input className={field} value={signature} onChange={(e) => setSignature(e.target.value)} placeholder={t.signatureHint} />
              </Label>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">{t.date}</span>
                <p className="py-3.5 text-lg" suppressHydrationWarning>
                  {new Date().toLocaleDateString(LOCALES[lang], { year: "numeric", month: "short", day: "numeric" })}
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-5 rounded-2xl bg-berry-50 p-3.5 text-sm font-medium text-berry-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          {step > 0 && (
            <button type="button" onClick={() => { setError(null); setStep(step - 1); }} className="flex-1 rounded-full border-2 border-line py-4 font-semibold text-muted hover:bg-cream">
              {t.back}
            </button>
          )}
          {step < 3 ? (
            <button type="button" onClick={next} className="flex-1 rounded-full bg-berry-500 py-4 text-lg font-semibold tracking-wide text-white uppercase shadow-lg hover:bg-berry-600">
              {t.next}
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={pending} className="flex-1 rounded-full bg-berry-500 py-4 text-lg font-semibold tracking-wide text-white uppercase shadow-lg hover:bg-berry-600 disabled:opacity-60">
              {pending ? t.submitting : t.submit}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Label({ text, hint, children }: { text: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{text}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

/** Big +/- counter, easy to use on a touch screen. */
function Counter({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="rounded-2xl border border-line p-3 text-center">
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className="grid size-11 place-items-center rounded-full bg-cream hover:bg-line" aria-label={`${label} −1`}>
          <Minus className="size-5" />
        </button>
        <span className="text-3xl font-bold" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(30, value + 1))} className="grid size-11 place-items-center rounded-full bg-cream hover:bg-line" aria-label={`${label} +1`}>
          <Plus className="size-5" />
        </button>
      </div>
    </div>
  );
}

function Notice({ title, text, note }: { title: string; text: string; note: string }) {
  return (
    <details className="group rounded-2xl border border-line">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold text-navy-500 [&::-webkit-details-marker]:hidden">
        {title}
        <span className="ml-auto text-xs text-muted transition group-open:rotate-180">▾</span>
      </summary>
      <div className="max-h-72 overflow-y-auto border-t border-line px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-muted">
        {note && <p className="mb-2 font-medium text-ink">{note}</p>}
        {/* The official notice text is in English, so it is always shown left to right. */}
        <div lang="en" dir="ltr" className="text-left">
          {text}
        </div>
      </div>
    </details>
  );
}
