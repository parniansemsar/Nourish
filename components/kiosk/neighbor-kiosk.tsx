"use client";
// Self check-in for neighbors: phone number -> confirm -> welcome screen.
// Resets automatically so the next person starts fresh.
import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, HeartHandshake, Leaf, Sparkles, UserPlus } from "lucide-react";
import { kioskCheckInAction, kioskLookupAction, type KioskCheckIn, type KioskLookup } from "@/app/welcome/actions";
import { PhoneKeypad } from "./keypad";

type Stage =
  | { step: "phone" }
  | { step: "new" }
  | { step: "lookup"; result: KioskLookup }
  | { step: "done"; result: KioskCheckIn };

const RESET_AFTER_MS = 15000;

/** "Emily J." + "!" would read "J.!", so skip the "!" after an initial. */
const exclaim = (text: string) => (text.endsWith(".") ? text : `${text}!`);

export function NeighborKiosk() {
  const [phone, setPhone] = useState("");
  const [stage, setStage] = useState<Stage>({ step: "phone" });
  const [busy, startTransition] = useTransition();

  const reset = useCallback(() => {
    setPhone("");
    setStage({ step: "phone" });
  }, []);

  // Clear personal info from the screen after a while.
  useEffect(() => {
    if (stage.step === "phone") return;
    const t = setTimeout(reset, RESET_AFTER_MS);
    return () => clearTimeout(t);
  }, [stage, reset]);

  const lookup = () => startTransition(async () => setStage({ step: "lookup", result: await kioskLookupAction(phone) }));
  const confirm = () => startTransition(async () => setStage({ step: "done", result: await kioskCheckInAction(phone) }));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
      <Link href="/welcome" className="mb-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-berry-600">
        <ArrowLeft className="size-4" /> Back
      </Link>

      {stage.step === "phone" && (
        <div className="animate-rise">
          <h1 className="font-hand text-center text-5xl font-bold tracking-wide text-ink uppercase sm:text-6xl">Check in</h1>
          <p className="mt-1 mb-6 text-center text-muted">Enter the phone number your household signed up with.</p>
          <PhoneKeypad value={phone} onChange={setPhone} onSubmit={lookup} submitLabel="Continue" busy={busy} />
          <button
            type="button"
            onClick={() => setStage({ step: "new" })}
            className="mx-auto mt-5 flex items-center gap-2 text-sm font-semibold text-leaf-700 hover:text-leaf-900"
          >
            <UserPlus className="size-4" /> First time at Nourish?
          </button>
        </div>
      )}

      {stage.step === "new" && (
        <Message
          icon={<HeartHandshake className="size-10 text-leaf-600" />}
          title="Welcome! We’re glad you’re here."
          text="A volunteer at the front desk will help you sign up. It only takes a few minutes."
          onDone={reset}
        />
      )}

      {stage.step === "lookup" && <LookupResult result={stage.result} onConfirm={confirm} onDone={reset} busy={busy} />}

      {stage.step === "done" &&
        (stage.result.ok ? (
          <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
            <CheckCircle2 className="mx-auto size-16 text-leaf-500" />
            <h2 className="font-hand mt-3 text-5xl font-bold tracking-wide uppercase">
              {exclaim(stage.result.firstVisit ? `Welcome, ${stage.result.name}` : `Welcome back, ${stage.result.name}`)}
            </h2>
            <p className="mt-1 text-muted">You’re checked in. Please head inside.</p>
            {stage.result.foods.length > 0 && (
              <div className="mt-6 rounded-2xl bg-cream p-5 text-left">
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-sun-500" /> Foods you might like today
                </p>
                <ul className="flex flex-wrap gap-2">
                  {stage.result.foods.map((f) => (
                    <li key={f.name} className="inline-flex items-center gap-1 rounded-full bg-leaf-50 px-3 py-1.5 text-sm text-leaf-900">
                      {f.organic && <Leaf className="size-3.5 text-leaf-500" aria-label="Organic" />}
                      {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <DoneButton onDone={reset} />
          </div>
        ) : (
          <Message
            icon={<HeartHandshake className="size-10 text-berry-500" />}
            title="Let’s get you some help"
            text={stage.result.message}
            onDone={reset}
          />
        ))}
    </div>
  );
}

function LookupResult({
  result,
  onConfirm,
  onDone,
  busy,
}: {
  result: KioskLookup;
  onConfirm: () => void;
  onDone: () => void;
  busy: boolean;
}) {
  switch (result.kind) {
    case "eligible":
      return (
        <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
          <p className="text-muted">Is this you?</p>
          <h2 className="font-hand mt-1 text-6xl font-bold tracking-wide uppercase">{result.name}</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onDone}
              className="rounded-full border-2 border-line py-4 text-lg font-semibold text-muted hover:bg-cream"
            >
              No, go back
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className="rounded-full bg-berry-500 py-4 text-lg font-semibold tracking-wide text-white uppercase shadow-lg hover:bg-berry-600 disabled:opacity-60"
            >
              {busy ? "Checking in…" : "Yes, check in"}
            </button>
          </div>
        </div>
      );
    case "visited":
      return (
        <Message
          icon={<Clock className="size-10 text-sun-500" />}
          title={exclaim(`Hi, ${result.name}`)}
          text="You’ve already visited this week. Households can visit once a week. If you need something, please see a volunteer."
          onDone={onDone}
        />
      );
    case "needs_help":
      return (
        <Message
          icon={<HeartHandshake className="size-10 text-berry-500" />}
          title={exclaim(`Hi, ${result.name}`)}
          text="Please see a volunteer at the front desk before shopping today. They’ll take care of you."
          onDone={onDone}
        />
      );
    case "not_found":
      return (
        <Message
          icon={<HeartHandshake className="size-10 text-berry-500" />}
          title="We couldn’t find that number"
          text="Please check the number or see a volunteer at the front desk. If this is your first visit, they’ll help you sign up."
          onDone={onDone}
        />
      );
    default:
      return <Message icon={<HeartHandshake className="size-10 text-berry-500" />} title="Sorry" text={result.message} onDone={onDone} />;
  }
}

function Message({ icon, title, text, onDone }: { icon: React.ReactNode; title: string; text: string; onDone: () => void }) {
  return (
    <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
      <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-cream">{icon}</span>
      <h2 className="mt-4 text-2xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-lg text-muted">{text}</p>
      <DoneButton onDone={onDone} />
    </div>
  );
}

function DoneButton({ onDone }: { onDone: () => void }) {
  return (
    <button
      type="button"
      onClick={onDone}
      className="mt-7 rounded-full bg-ink px-10 py-3.5 text-sm font-semibold tracking-wide text-white uppercase hover:bg-navy-700"
    >
      Done
    </button>
  );
}
