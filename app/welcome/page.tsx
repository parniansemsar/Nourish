"use client";
import Link from "next/link";
import { ArrowRight, HandHeart, ShoppingBasket, UserPlus } from "lucide-react";
import { useKioskLanguage } from "@/components/kiosk/language";

export default function WelcomePage() {
  const { t, lang } = useKioskLanguage();
  return (
    <div lang={lang} className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center">
      <section className="bg-nourish-gradient relative overflow-hidden rounded-[2rem] px-8 py-10 text-white shadow-card sm:px-12 sm:py-14">
        <span aria-hidden className="absolute -top-20 -right-10 size-72 rounded-full bg-white/10" />
        <span aria-hidden className="absolute -right-28 -bottom-32 size-80 rounded-full bg-white/10" />
        <p className="relative text-lg font-medium text-white/90">{t.tagline}</p>
        <span aria-hidden className="relative mt-3 block h-0.5 w-14 rounded bg-white/80" />
        <h1 className="font-hand relative mt-3 text-6xl leading-none font-bold tracking-wide uppercase sm:text-8xl">
          {t.welcomeTitle}
        </h1>
        <p className="relative mt-4 max-w-xl text-lg text-white/90">{t.welcomeIntro}</p>
      </section>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <BigChoice href="/welcome/neighbor" icon={<ShoppingBasket className="size-9" />} title={t.foodTitle} text={t.foodText} tone="pink" />
        <BigChoice href="/welcome/volunteer" icon={<HandHeart className="size-9" />} title={t.volTitle} text={t.volText} tone="green" />
      </div>
      <Link href="/welcome/signup" className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-6 py-3 font-semibold text-leaf-700 shadow-card hover:border-leaf-500">
        <UserPlus className="size-5" /> {t.firstTime} {t.signUp}
      </Link>
    </div>
  );
}

function BigChoice({ href, icon, title, text, tone }: { href: string; icon: React.ReactNode; title: string; text: string; tone: "pink" | "green" }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-6 rounded-[2rem] border border-line bg-paper p-7 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99] sm:p-9"
    >
      <span
        className={
          tone === "pink"
            ? "grid size-20 shrink-0 place-items-center rounded-3xl bg-berry-50 text-berry-500"
            : "grid size-20 shrink-0 place-items-center rounded-3xl bg-leaf-50 text-leaf-600"
        }
      >
        {icon}
      </span>
      <span className="flex-1">
        <span className="block text-2xl font-bold">{title}</span>
        <span className="mt-1 block text-muted">{text}</span>
      </span>
      <ArrowRight className="size-7 text-muted transition group-hover:translate-x-1 group-hover:text-berry-500 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
    </Link>
  );
}
