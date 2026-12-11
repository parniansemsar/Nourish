"use client";
// App navigation. Pages that aren't built yet are shown as "Soon".
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Apple,
  FileText,
  QrCode,
  Network,
  LogOut,
  MonitorSmartphone,
  ClipboardCheck,
  HandHeart,
  LayoutDashboard,
  Package,
  Truck,
  Users,
} from "lucide-react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/format";
import { logoutAction } from "@/app/login/actions";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, ready: true },
  { href: "/check-in", label: "Check-in", icon: ClipboardCheck, ready: true },
  { href: "/households", label: "Households", icon: Users, ready: true },
  { href: "/volunteers", label: "Volunteers", icon: HandHeart, ready: true },
  { href: "/rescues", label: "Rescues", icon: Truck, ready: true },
  { href: "/inventory", label: "Inventory", icon: Package, ready: true },
  { href: "/foods", label: "Foods & cultures", icon: Apple, ready: true },
];

// Extra tools, listed under a small "More" heading.
const MORE = [
  { href: "/planner", label: "Fair-share planner", icon: Network },
  { href: "/report", label: "Weekly report", icon: FileText },
  { href: "/qr", label: "QR codes", icon: QrCode },
];

export function Sidebar({ protectedMode }: { protectedMode: boolean }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col print:hidden border-b border-line bg-paper text-ink md:sticky md:border-r md:border-b-0 md:top-0 md:h-screen md:w-64">
      <div className="flex items-center gap-3 px-6 py-6">
        <Logo />
        <div>
          <p className="font-hand text-4xl leading-none font-bold tracking-wider text-leaf-500 uppercase">Nourish</p>
          <p className="mt-0.5 text-xs text-muted">Food shelf operations</p>
        </div>
      </div>

      <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
        {NAV.map(({ href, label, icon: Icon, ready }) => {
          const active = ready && (href === "/" ? pathname === "/" : pathname.startsWith(href));
          const classes = cn(
            "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            active && "bg-berry-50 text-berry-600",
            !active && ready && "text-navy-500 hover:bg-cream",
            !ready && "cursor-not-allowed text-muted/60",
          );
          const content = (
            <>
              <Icon className="size-4.5" aria-hidden />
              <span>{label}</span>
              {!ready && (
                <span className="ml-auto rounded-full bg-cream px-2 py-0.5 text-[10px] tracking-wide uppercase">
                  Soon
                </span>
              )}
            </>
          );
          return ready ? (
            <Link key={href} href={href} className={classes} aria-current={active ? "page" : undefined}>
              {content}
            </Link>
          ) : (
            <span key={href} className={classes} aria-disabled>
              {content}
            </span>
          );
        })}

        <p className="hidden px-3 pt-4 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase md:block">More</p>
        {MORE.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                active ? "bg-berry-50 text-berry-600" : "text-muted hover:bg-cream hover:text-navy-500",
              )}
            >
              <Icon className="size-4" aria-hidden />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex gap-1 px-3 pb-3 md:mt-4 md:flex-col">
        <a
          href="/welcome"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-500 hover:bg-cream"
        >
          <MonitorSmartphone className="size-4.5" aria-hidden />
          Open welcome kiosk
        </a>
        {protectedMode && (
          <form action={logoutAction}>
            <SignOutButton />
          </form>
        )}
      </div>

      <div className="mt-auto hidden px-6 py-6 text-xs leading-relaxed text-muted md:block">
        <span className="font-medium text-navy-500">Fighting Hunger. Feeding Hope.</span>
        <br />
        CISC 450 project · sample data only
      </div>
    </aside>
  );
}

/** A simple leaf-in-a-bowl mark. */
function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="size-10" aria-hidden>
      <rect width="40" height="40" rx="12" fill="#009537" />
      <path d="M9 21h22a11 11 0 0 1-22 0Z" fill="#ffffff" />
      <path d="M20 19c0-6 4-10 10-10 0 6-4 10-10 10Z" fill="#ff6a00" />
      <path d="M20 19c0-4-3-7-7-7 0 4 3 7 7 7Z" fill="#ee0979" />
    </svg>
  );
}

/** Disabled while signing out, so a second click can't send the request twice. */
function SignOutButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-cream disabled:opacity-50"
    >
      <LogOut className="size-4.5" aria-hidden />
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
