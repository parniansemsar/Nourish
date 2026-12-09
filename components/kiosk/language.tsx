"use client";
// Holds the kiosk's current language. It lives in the /welcome layout, so it
// survives moving between kiosk pages, and resets to English on a page reload.
import { createContext, useContext, useState } from "react";
import { Languages } from "lucide-react";
import { LANGUAGES, MESSAGES, RTL_LANGS, type Lang, type Messages } from "@/lib/i18n/kiosk";
import { cn } from "@/lib/format";

type Ctx = { lang: Lang; t: Messages; setLang: (l: Lang) => void };
const LanguageContext = createContext<Ctx>({ lang: "en", t: MESSAGES.en, setLang: () => {} });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  return <LanguageContext.Provider value={{ lang, t: MESSAGES[lang], setLang }}>{children}</LanguageContext.Provider>;
}

export const useKioskLanguage = () => useContext(LanguageContext);

/** Outer kiosk wrapper: sets the language and flips the layout for right-to-left languages (Arabic). */
export function KioskFrame({ children }: { children: React.ReactNode }) {
  const { lang } = useKioskLanguage();
  return (
    <div lang={lang} dir={RTL_LANGS.includes(lang) ? "rtl" : "ltr"} className="flex min-h-screen flex-col bg-cream">
      {children}
    </div>
  );
}

export function LanguagePicker() {
  const { lang, setLang } = useKioskLanguage();
  return (
    <div className="flex items-center gap-1 rounded-full border border-line bg-paper p-1 shadow-card" role="group" aria-label="Language">
      <Languages className="mx-1.5 size-4 text-muted" aria-hidden />
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          className={cn(
            "rounded-full px-3 py-1.5 text-sm font-semibold transition",
            lang === l.code ? "bg-berry-500 text-white" : "text-navy-500 hover:bg-cream",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
