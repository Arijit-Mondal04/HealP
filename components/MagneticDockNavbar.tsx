"use client";

import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import {
  ArrowRight,
  Globe,
  HelpCircle,
  Home,
  Shield,
  Workflow,
} from "lucide-react";
import type { Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP);

interface MagneticDockNavbarProps {
  lang: Language;
  setLang: (lang: Language) => void;
}

const PILL_BASE =
  "px-3.5 py-2 rounded-full flex items-center gap-2 whitespace-nowrap text-xs sm:text-sm font-semibold transition-colors will-change-transform";

const LIGHT_PILL_BUTTON = `${PILL_BASE} bg-slate-50/90 border border-slate-200/80 text-slate-700 hover:text-[#00635D] hover:bg-teal-50/60 hover:border-[#00635D]/35`;

const PORTAL_PILL_BUTTON = `${PILL_BASE} bg-[#00635D] text-white hover:bg-[#004D48] shadow-[0_6px_16px_rgba(0,99,93,0.24)]`;

export function MagneticDockNavbar({ lang, setLang }: MagneticDockNavbarProps) {
  const lenis = useLenis();
  const patientsHref = lang === "bn" ? "/patients?lang=bn" : "/patients";

  const { contextSafe } = useGSAP();

  const handleMouseMove = contextSafe((event: React.MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const pullX = (event.clientX - centerX) * 0.2;
    const pullY = (event.clientY - centerY) * 0.2;

    gsap.to(el, {
      x: pullX,
      y: pullY,
      scale: 1.06,
      rotation: pullX * 0.04,
      duration: 0.35,
      ease: "power3.out",
      overwrite: "auto",
    });
  });

  const handleMouseLeave = contextSafe((event: React.MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    gsap.to(el, {
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.65,
      ease: "elastic.out(1, 0.4)",
      overwrite: "auto",
    });
  });

  const handleClick = contextSafe((event: React.MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    gsap
      .timeline()
      .to(el, {
        scaleX: 1.14,
        scaleY: 0.88,
        duration: 0.1,
        ease: "power2.out",
      })
      .to(el, {
        scaleX: 0.94,
        scaleY: 1.08,
        duration: 0.12,
        ease: "power2.out",
      })
      .to(el, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.25,
        ease: "elastic.out(1, 0.5)",
      });
  });

  function scrollToTarget(target: "#top" | "#how-it-works" | "#security" | "#faq") {
    if (target === "#top") {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1 });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <header className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-[96vw]">
      <nav
        aria-label="Magnetic Dock Navigation"
        className="bg-white/90 backdrop-blur-xl border border-slate-200 shadow-[0_10px_30px_rgba(15,23,42,0.08)] rounded-full px-3 py-2 flex items-center gap-1.5 md:gap-2 overflow-x-auto no-scrollbar"
      >
        {/* 1. Home */}
        <button
          type="button"
          aria-label={lang === "bn" ? "হোম" : "Home"}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => {
            handleClick(e);
            scrollToTarget("#top");
          }}
          className={LIGHT_PILL_BUTTON}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>{lang === "bn" ? "হোম" : "Home"}</span>
        </button>

        {/* 2. How it works */}
        <button
          type="button"
          aria-label={lang === "bn" ? "কীভাবে কাজ করে" : "How it works"}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => {
            handleClick(e);
            scrollToTarget("#how-it-works");
          }}
          className={LIGHT_PILL_BUTTON}
        >
          <Workflow className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">
            {lang === "bn" ? "কীভাবে কাজ করে" : "How it works"}
          </span>
        </button>

        {/* 3. Security */}
        <button
          type="button"
          aria-label={lang === "bn" ? "নিরাপত্তা" : "Security"}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => {
            handleClick(e);
            scrollToTarget("#security");
          }}
          className={LIGHT_PILL_BUTTON}
        >
          <Shield className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">
            {lang === "bn" ? "নিরাপত্তা" : "Security"}
          </span>
        </button>

        {/* 4. FAQ */}
        <button
          type="button"
          aria-label={lang === "bn" ? "প্রশ্নোত্তর" : "FAQ"}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => {
            handleClick(e);
            scrollToTarget("#faq");
          }}
          className={LIGHT_PILL_BUTTON}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">
            {lang === "bn" ? "প্রশ্নোত্তর" : "FAQ"}
          </span>
        </button>

        {/* 5. Language Toggle */}
        <button
          type="button"
          aria-label="Toggle Language বাংলা / EN"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => {
            handleClick(e);
            setLang(lang === "en" ? "bn" : "en");
          }}
          className={LIGHT_PILL_BUTTON}
        >
          <Globe className="w-4 h-4 shrink-0" />
          <span>{lang === "en" ? "বাংলা" : "EN"}</span>
        </button>

        {/* 6. Open Portal */}
        <Link
          href={patientsHref}
          aria-label={lang === "bn" ? "পোর্টাল খুলুন" : "Open Portal"}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          className={PORTAL_PILL_BUTTON}
        >
          <span>{lang === "bn" ? "পোর্টাল খুলুন" : "Open Portal"}</span>
          <ArrowRight className="w-4 h-4 shrink-0 stroke-[2.25]" />
        </Link>
      </nav>
    </header>
  );
}
