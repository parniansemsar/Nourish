import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { LanguagePicker, LanguageProvider } from "@/components/kiosk/language";

export const metadata: Metadata = { title: { default: "Welcome", template: "%s · Nourish" } };

// Public kiosk layout: no sidebar, big friendly header, nothing staff-only.
export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <div className="flex min-h-screen flex-col bg-cream">
        <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-10">
          <Link href="/welcome" className="flex items-center gap-3">
            <svg viewBox="0 0 40 40" className="size-11" aria-hidden>
              <rect width="40" height="40" rx="12" fill="#009537" />
              <path d="M9 21h22a11 11 0 0 1-22 0Z" fill="#ffffff" />
              <path d="M20 19c0-6 4-10 10-10 0 6-4 10-10 10Z" fill="#ff6a00" />
              <path d="M20 19c0-4-3-7-7-7 0 4 3 7 7 7Z" fill="#ee0979" />
            </svg>
            <span className="font-hand text-4xl font-bold tracking-wider text-leaf-500 uppercase">Nourish</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <LanguagePicker />
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold text-navy-500 shadow-card transition hover:border-berry-500 hover:text-berry-600"
            >
              <Lock className="size-4" aria-hidden />
              Staff sign in
            </Link>
          </div>
        </header>
        <main className="flex flex-1 flex-col px-5 pb-10 sm:px-10">{children}</main>
        <footer className="flex justify-center gap-5 pb-6 text-xs text-muted">
          <Link href="/welcome/qr" className="hover:text-berry-600">QR codes</Link>
          <Link href="/login" className="hover:text-berry-600">Staff sign in</Link>
        </footer>
      </div>
    </LanguageProvider>
  );
}
