"use client";

import Link from "next/link";
import type { Language } from "@/lib/i18n";

interface PortalNavbarProps {
  language: Language;
  onLanguageChange: (nextLang: Language) => void;
  switchPortal: {
    href: string;
    desktopLabel: string;
    mobileLabel: string;
  };
}

const NAVBAR_COPY: Record<
  Language,
  {
    demoPill: string;
    demoTooltip: string;
    home: string;
  }
> = {
  en: {
    demoPill: "DEMO",
    demoTooltip: "Test / demo data only",
    home: "Home",
  },
  bn: {
    demoPill: "ডেমো",
    demoTooltip: "শুধুমাত্র টেস্ট / ডেমো ডেটা",
    home: "হোম",
  },
};

export function PortalNavbar({
  language,
  onLanguageChange,
  switchPortal,
}: PortalNavbarProps) {
  const copy = NAVBAR_COPY[language];

  return (
    <header className="sticky top-0 z-50 h-14 md:h-16 bg-white/75 backdrop-blur-[18px] border-b border-slate-900/8 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
      <div className="mx-auto max-w-5xl h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: HealP Logo -> DEMO Pill -> 1px Divider -> Home Link */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 min-h-[40px] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00635D]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00635D] text-white font-bold text-xs shadow-xs">
              H+
            </span>
            <span className="text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
              HealP
            </span>
          </Link>

          <span
            title={copy.demoTooltip}
            className="inline-flex items-center rounded-full bg-[#0F172A] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white whitespace-nowrap cursor-default"
          >
            {copy.demoPill}
          </span>

          <span
            aria-hidden="true"
            className="hidden md:block h-4 w-px bg-slate-200 shrink-0"
          />

          <Link
            href="/"
            className={`hidden md:inline-flex items-center min-h-[40px] rounded-lg px-2 text-sm font-medium text-slate-600 hover:text-[#00635D] transition whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
              language === "bn" ? "font-semibold" : ""
            }`}
          >
            {copy.home}
          </Link>
        </div>

        {/* Right: Balanced Glass Pills (Portal Switch + EN | বাংলা Toggle) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            href={switchPortal.href}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-white/60 backdrop-blur-md border border-slate-900/10 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-[#00635D] shadow-xs transition-all hover:bg-[#ECFDF8] hover:border-[#00635D]/30 hover:-translate-y-[1px] whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#00635D]"
          >
            <span className="sm:hidden">{switchPortal.mobileLabel}</span>
            <span className="hidden sm:inline">{switchPortal.desktopLabel}</span>
          </Link>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex min-h-[40px] shrink-0 items-center rounded-full bg-white/60 border border-slate-900/10 p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={() => onLanguageChange("en")}
              className={`min-h-[32px] rounded-full px-2.5 sm:px-3 py-1 text-xs font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                language === "en"
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <span className="sm:hidden">EN</span>
              <span className="hidden sm:inline">English</span>
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange("bn")}
              className={`min-h-[32px] rounded-full px-2.5 sm:px-3 py-1 text-xs font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                language === "bn"
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
