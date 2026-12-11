"use client";
import { use, useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { loginAction } from "./actions";

export function LoginForm({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = use(searchParams);
  const next = typeof params.next === "string" ? params.next : "/dashboard";
  const [error, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="mt-6 space-y-3">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="sr-only">Passcode</span>
        <span className="relative block">
          <Lock className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            name="passcode"
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            placeholder="Passcode"
            className="w-full rounded-2xl border border-line bg-paper py-3.5 pr-4 pl-11 focus:border-berry-500 focus:ring-4 focus:ring-berry-100 focus:outline-none"
          />
        </span>
      </label>
      {error && <p role="alert" className="text-sm font-medium text-berry-700">{error}</p>}
      <button
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-berry-500 py-3.5 text-sm font-semibold tracking-wide text-white uppercase hover:bg-berry-600 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Sign in
      </button>
    </form>
  );
}
