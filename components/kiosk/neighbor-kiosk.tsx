"use client";
// Self check-in for neighbors: phone number -> confirm -> welcome screen.
// Resets automatically (back to English) so the next person starts fresh.
import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarX, CheckCircle2, Clock, HeartHandshake, Leaf, RefreshCw, Sparkles, UserPlus } from "lucide-react";
import { kioskCheckInAction, kioskLookupAction, type KioskCheckIn, type KioskLookup } from "@/app/welcome/actions";
import type { Messages } from "@/lib/i18n/kiosk";
import { PhoneKeypad } from "./keypad";
import { SignupForm } from "./signup-form";
import { useKioskLanguage } from "./language";

type Stage =
  | { step: "phone" }
  | { step: "lookup"; result: KioskLookup }
  | { step: "done"; result: KioskCheckIn }
  | { step: "renew" };

const RESET_AFTER_MS = 15000;

/** Server error codes -> translated sentences. */
const checkInError = (t: Messages, code: string) =>
  code === "not_found" ? t.notFoundText : code === "see_volunteer" ? t.seeVolunteer : code === "digits" ? t.enterAllDigits : t.errorText;

export function NeighborKiosk({ cultures }: { cultures: { culture_id: number; name: string }[] }) {
  const { t, lang, setLang } = useKioskLanguage();
  const [phone, setPhone] = useState("");
  const [stage, setStage] = useState<Stage>({ step: "phone" });
  const [busy, startTransition] = useTransition();

  const reset = useCallback(() => {
    setPhone("");
    setStage({ step: "phone" });
  }, []);

  // Clear personal info from the screen after a while, and go back to English.
  useEffect(() => {
    // No auto-reset while someone is filling in the renewal form.
    if (stage.step === "phone" || stage.step === "renew") return;
    const timer = setTimeout(() => {
      reset();
      setLang("en");
    }, RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [stage, reset, setLang]);

  const lookup = () => startTransition(async () => setStage({ step: "lookup", result: await kioskLookupAction(phone) }));
  const confirm = () => startTransition(async () => setStage({ step: "done", result: await kioskCheckInAction(phone) }));

  if (stage.step === "renew") {
    const shown = `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
    return <SignupForm cultures={cultures} renewPhone={shown} onExit={reset} />;
  }

  return (
    <div lang={lang} className="mx-auto flex w-full max-w-xl flex-1 flex-col">
      <Link href="/welcome" className="mb-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-berry-600">
        <ArrowLeft className="size-4 rtl:rotate-180" /> {t.back}
      </Link>

      {stage.step === "phone" && (
        <div className="animate-rise">
          <h1 className="font-hand text-center text-5xl font-bold tracking-wide text-ink uppercase sm:text-6xl">{t.checkInTitle}</h1>
          <p className="mt-1 mb-6 text-center text-muted">{t.checkInPrompt}</p>
          <PhoneKeypad value={phone} onChange={setPhone} onSubmit={lookup} submitLabel={t.continue} busyLabel={t.oneMoment} clearLabel={t.clear} busy={busy} />
          <Link
            href="/welcome/signup"
            className="mx-auto mt-5 flex w-fit items-center gap-2 text-sm font-semibold text-leaf-700 hover:text-leaf-900"
          >
            <UserPlus className="size-4" /> {t.firstTime} {t.signUp}
          </Link>
        </div>
      )}

      {stage.step === "lookup" && (
        <LookupResult t={t} result={stage.result} onConfirm={confirm} onRenew={() => setStage({ step: "renew" })} onDone={reset} busy={busy} />
      )}

      {stage.step === "done" &&
        (stage.result.ok ? (
          <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
            <CheckCircle2 className="mx-auto size-16 text-leaf-500" />
            <h2 className="font-hand mt-3 text-5xl font-bold tracking-wide uppercase">
              {stage.result.firstVisit ? t.welcomeName(stage.result.name) : t.welcomeBackName(stage.result.name)}
            </h2>
            <p className="mt-1 text-muted">{t.checkedIn}</p>
            {stage.result.foods.length > 0 && (
              <div className="mt-6 rounded-2xl bg-cream p-5 text-left">
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-sun-500" /> {t.foodsYouMightLike}
                </p>
                <ul className="flex flex-wrap gap-2" lang="en" dir="ltr">
                  {stage.result.foods.map((f) => (
                    <li key={f.name} className="inline-flex items-center gap-1 rounded-full bg-leaf-50 px-3 py-1.5 text-sm text-leaf-900">
                      {f.organic && <Leaf className="size-3.5 text-leaf-500" aria-label="Organic" />}
                      {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <DoneButton label={t.done} onDone={reset} />
          </div>
        ) : (
          <Message
            icon={<HeartHandshake className="size-10 text-berry-500" />}
            title={t.helpTitle}
            text={checkInError(t, stage.result.code)}
            doneLabel={t.done}
            onDone={reset}
          />
        ))}
    </div>
  );
}

function LookupResult({
  t,
  result,
  onConfirm,
  onRenew,
  onDone,
  busy,
}: {
  t: Messages;
  result: KioskLookup;
  onConfirm: () => void;
  onRenew: () => void;
  onDone: () => void;
  busy: boolean;
}) {
  switch (result.kind) {
    case "eligible":
      return (
        <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
          <p className="text-muted">{t.isThisYou}</p>
          <h2 className="font-hand mt-1 text-6xl font-bold tracking-wide uppercase">{result.name}</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={onDone} className="rounded-full border-2 border-line py-4 text-lg font-semibold text-muted hover:bg-cream">
              {t.noGoBack}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="rounded-full bg-berry-500 py-4 text-lg font-semibold tracking-wide text-white uppercase shadow-lg hover:bg-berry-600 disabled:opacity-60"
            >
              {busy ? t.checkingIn : t.yesCheckIn}
            </button>
          </div>
        </div>
      );
    case "visited":
      return <Message icon={<Clock className="size-10 text-sun-500" />} title={t.hiName(result.name)} text={t.visitedText} doneLabel={t.done} onDone={onDone} />;
    case "expired":
      return (
        <Message icon={<CalendarX className="size-10 text-berry-500" />} title={t.expiredTitle(result.name)} text={t.expiredText} doneLabel={t.done} onDone={onDone}>
          <button
            type="button"
            onClick={onRenew}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-berry-500 px-8 py-3.5 font-semibold tracking-wide text-white uppercase hover:bg-berry-600"
          >
            <RefreshCw className="size-4" /> {t.renewButton}
          </button>
        </Message>
      );
    case "needs_help":
      return <Message icon={<HeartHandshake className="size-10 text-berry-500" />} title={t.hiName(result.name)} text={t.needsHelpText} doneLabel={t.done} onDone={onDone} />;
    case "not_found":
      return (
        <Message icon={<HeartHandshake className="size-10 text-berry-500" />} title={t.notFoundTitle} text={t.notFoundText} doneLabel={t.done} onDone={onDone}>
          <Link href="/welcome/signup" className="mt-6 inline-flex items-center gap-2 rounded-full bg-berry-500 px-8 py-3.5 font-semibold tracking-wide text-white uppercase hover:bg-berry-600">
            <UserPlus className="size-4" /> {t.signUp}
          </Link>
        </Message>
      );
    default:
      return (
        <Message
          icon={<HeartHandshake className="size-10 text-berry-500" />}
          title={t.sorry}
          text={"code" in result && result.code === "digits" ? t.enterAllDigits : t.errorText}
          doneLabel={t.done}
          onDone={onDone}
        />
      );
  }
}

function Message({
  icon,
  title,
  text,
  doneLabel,
  onDone,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  doneLabel: string;
  onDone: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
      <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-cream">{icon}</span>
      <h2 className="mt-4 text-2xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-lg text-muted">{text}</p>
      {children}
      <div>
        <DoneButton label={doneLabel} onDone={onDone} />
      </div>
    </div>
  );
}

function DoneButton({ label, onDone }: { label: string; onDone: () => void }) {
  return (
    <button
      type="button"
      onClick={onDone}
      className="mt-7 rounded-full bg-ink px-10 py-3.5 text-sm font-semibold tracking-wide text-white uppercase hover:bg-navy-700"
    >
      {label}
    </button>
  );
}
