// Small, reusable UI building blocks used across pages.
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/format";

export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-2xl border border-line bg-paper shadow-card", className)}
      {...props}
    />
  );
}

export function CardHeader({ title, icon, action }: { title: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
      {icon}
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}

type Tone = "neutral" | "green" | "red" | "amber" | "blue";

const TONES: Record<Tone, string> = {
  neutral: "bg-cream text-muted ring-line",
  green: "bg-leaf-50 text-leaf-700 ring-leaf-100",
  red: "bg-berry-50 text-berry-700 ring-berry-100",
  amber: "bg-sun-50 text-sun-700 ring-sun-100",
  blue: "bg-sky-50 text-sky-800 ring-sky-100",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "secondary" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide uppercase transition",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-berry-500 text-white shadow-sm hover:bg-berry-600 active:translate-y-px",
        variant === "secondary" && "border border-line bg-paper text-ink hover:bg-cream",
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="bg-nourish-gradient relative mb-8 overflow-hidden rounded-3xl px-7 py-7 text-white shadow-card md:px-10">
      {/* soft decorative circles, echoing the website hero */}
      <span aria-hidden className="absolute -top-16 -right-10 size-56 rounded-full bg-white/10" />
      <span aria-hidden className="absolute -right-24 -bottom-24 size-64 rounded-full bg-white/10" />
      {eyebrow && <p className="relative text-sm font-medium text-white/90">{eyebrow}</p>}
      <span aria-hidden className="relative mt-2 block h-0.5 w-12 rounded bg-white/80" />
      <h1 className="font-hand relative mt-2 text-5xl leading-none font-bold tracking-wide uppercase md:text-6xl">{title}</h1>
      {children && <div className="relative mt-2 max-w-2xl text-white/90">{children}</div>}
    </header>
  );
}

/** A big number with a label, used on the dashboard and page headers. */
export function StatTile({
  label,
  value,
  sub,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: "neutral" | "green" | "pink" | "orange" | "navy";
}) {
  const iconTone = {
    neutral: "bg-cream text-muted",
    green: "bg-leaf-50 text-leaf-600",
    pink: "bg-berry-50 text-berry-500",
    orange: "bg-sun-50 text-sun-500",
    navy: "bg-[#eef0f8] text-navy-500",
  }[tone];
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {icon && <span className={cn("grid size-9 place-items-center rounded-xl", iconTone)}>{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </Card>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-sm text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-line/60", className)} />;
}

/** Collapsed "How this works" section: the explanation is one click away. */
export function MoreInfo({ label = "How this works", children }: { label?: string; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border border-line bg-paper shadow-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3 text-sm font-semibold text-muted hover:text-ink [&::-webkit-details-marker]:hidden">
        <span className="grid size-5 place-items-center rounded-full border border-current text-[11px]">i</span>
        {label}
        <span className="ml-auto text-xs transition group-open:rotate-180">▾</span>
      </summary>
      <div className="border-t border-line">{children}</div>
    </details>
  );
}
