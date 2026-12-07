"use client";
// Form helpers shared by every page. <ActionForm> wires a <form> to a server
// action with React's useActionState, shows the success/error message, and
// clears the form after a successful save.
import { startTransition, useActionState, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { ActionResult } from "@/lib/types";
import { cn } from "@/lib/format";

export type FormAction = (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;

export function ActionForm({
  action,
  children,
  submitLabel,
  className,
  resetOnSuccess = true,
  onSuccess,
}: {
  action: FormAction;
  children: ReactNode;
  submitLabel: string;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      if (resetOnSuccess) formRef.current?.reset();
      onSuccess?.();
    }
    // Only react to a new result, not to prop changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form
      ref={formRef}
      // Submit manually instead of <form action>, because React resets a form
      // after every action, which would wipe what the volunteer typed on an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className={cn("space-y-4", className)}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-berry-500 px-6 py-2.5 text-sm font-semibold tracking-wide text-white uppercase shadow-sm transition hover:bg-berry-600 disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {pending ? "Saving…" : submitLabel}
        </button>
        {state && !pending && <FormMessage result={state} />}
      </div>
    </form>
  );
}

export function FormMessage({ result }: { result: ActionResult }) {
  return (
    <p
      role="status"
      className={cn(
        "animate-rise flex items-center gap-1.5 text-sm font-medium",
        result.ok ? "text-leaf-700" : "text-berry-700",
      )}
    >
      {result.ok ? <CheckCircle2 className="size-4" aria-hidden /> : <XCircle className="size-4" aria-hidden />}
      {result.message}
    </p>
  );
}

const fieldClass =
  "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-berry-500 focus:ring-4 focus:ring-berry-100 focus:outline-none";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cn(fieldClass, props.className)} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cn(fieldClass, "appearance-auto", props.className)} />;
}

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" {...props} className="size-4 rounded accent-berry-500" />
      {label}
    </label>
  );
}
