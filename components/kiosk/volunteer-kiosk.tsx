"use client";
// Volunteer sign-in: phone number -> hours -> thank-you screen.
import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, HandHeart, HeartHandshake, PartyPopper } from "lucide-react";
import { kioskVolunteerAction } from "@/app/welcome/actions";
import { cn } from "@/lib/format";
import { PhoneKeypad } from "./keypad";

const HOURS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6];

type Stage = { step: "phone" } | { step: "hours" } | { step: "done"; ok: boolean; text: string };

export function VolunteerKiosk() {
  const [phone, setPhone] = useState("");
  const [hours, setHours] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>({ step: "phone" });
  const [busy, startTransition] = useTransition();

  const reset = useCallback(() => {
    setPhone("");
    setHours(null);
    setStage({ step: "phone" });
  }, []);

  useEffect(() => {
    if (stage.step !== "done") return;
    const t = setTimeout(reset, 12000);
    return () => clearTimeout(t);
  }, [stage, reset]);

  function submit() {
    if (hours === null) return;
    startTransition(async () => {
      const r = await kioskVolunteerAction(phone, hours);
      setStage(
        r.ok
          ? { step: "done", ok: true, text: `Thanks, ${r.name}! ${hours} ${hours === 1 ? "hour" : "hours"} logged for today.` }
          : { step: "done", ok: false, text: r.message },
      );
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
      <Link href="/welcome" className="mb-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-berry-600">
        <ArrowLeft className="size-4" /> Back
      </Link>

      {stage.step === "phone" && (
        <div className="animate-rise">
          <h1 className="font-hand text-center text-5xl font-bold tracking-wide uppercase sm:text-6xl">Volunteer sign-in</h1>
          <p className="mt-1 mb-6 text-center text-muted">Thank you for being here! Enter your phone number.</p>
          <PhoneKeypad value={phone} onChange={setPhone} onSubmit={() => setStage({ step: "hours" })} submitLabel="Next" />
        </div>
      )}

      {stage.step === "hours" && (
        <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
          <HandHeart className="mx-auto size-12 text-leaf-600" />
          <h2 className="mt-3 text-2xl font-bold">How many hours are you volunteering today?</h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {HOURS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHours(h)}
                aria-pressed={hours === h}
                className={cn(
                  "rounded-2xl border-2 py-4 text-xl font-semibold transition",
                  hours === h ? "border-leaf-500 bg-leaf-500 text-white" : "border-line hover:border-leaf-500",
                )}
              >
                {h}
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setStage({ step: "phone" })} className="rounded-full border-2 border-line py-4 font-semibold text-muted hover:bg-cream">
              Back
            </button>
            <button
              type="button"
              disabled={hours === null || busy}
              onClick={submit}
              className="rounded-full bg-berry-500 py-4 font-semibold tracking-wide text-white uppercase shadow-lg hover:bg-berry-600 disabled:bg-line disabled:text-muted disabled:shadow-none"
            >
              {busy ? "Saving…" : "Sign in"}
            </button>
          </div>
        </div>
      )}

      {stage.step === "done" && (
        <div className="animate-rise mt-4 rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card">
          <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-cream">
            {stage.ok ? <PartyPopper className="size-10 text-sun-500" /> : <HeartHandshake className="size-10 text-berry-500" />}
          </span>
          <h2 className="mt-4 text-2xl font-bold">{stage.ok ? "You’re signed in!" : "Almost there"}</h2>
          <p className="mx-auto mt-2 max-w-md text-lg text-muted">{stage.text}</p>
          <button type="button" onClick={reset} className="mt-7 rounded-full bg-ink px-10 py-3.5 text-sm font-semibold tracking-wide text-white uppercase hover:bg-navy-700">
            Done
          </button>
        </div>
      )}
    </div>
  );
}
