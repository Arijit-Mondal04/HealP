"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import {
  ArrowRightLeft,
  Camera,
  Clock,
  FileCheck2,
  FlaskConical,
  Globe,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { TRANSLATIONS, type Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface TagConfig {
  id: string;
  enLabel: string;
  bnLabel: string;
  pillClass: string;
  iconClass: string;
  xStart: number;
  yStart: number;
  startRotate: number;
  icon:
    | "briefing"
    | "allergy"
    | "files"
    | "labs"
    | "scan"
    | "bilingual"
    | "privacy"
    | "flow";
}

const PILL_SURFACE =
  "border shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200";

const TAG_CONFIGS: readonly TagConfig[] = [
  {
    id: "briefing",
    enLabel: "30-SEC BRIEFING",
    bnLabel: "৩০-সেকেন্ড ব্রিফিং",
    pillClass: `${PILL_SURFACE} bg-teal-50/90 border-teal-200/80 text-teal-900`,
    iconClass: "text-teal-600",
    xStart: -260,
    yStart: -90,
    startRotate: -16,
    icon: "briefing",
  },
  {
    id: "allergy",
    enLabel: "ALLERGY ALERTS",
    bnLabel: "অ্যালার্জি সতর্কতা",
    pillClass: `${PILL_SURFACE} bg-rose-50/90 border-rose-200/80 text-rose-900`,
    iconClass: "text-rose-600",
    xStart: -90,
    yStart: -120,
    startRotate: 12,
    icon: "allergy",
  },
  {
    id: "no-lost-files",
    enLabel: "NO LOST FILES",
    bnLabel: "হারানো ফাইল নয়",
    pillClass: `${PILL_SURFACE} bg-slate-100/90 border-slate-200/90 text-slate-900`,
    iconClass: "text-slate-600",
    xStart: 95,
    yStart: -120,
    startRotate: -10,
    icon: "files",
  },
  {
    id: "zero-repeat",
    enLabel: "ZERO REPEAT TESTS",
    bnLabel: "পুনরাবৃত্ত টেস্ট নয়",
    pillClass: `${PILL_SURFACE} bg-amber-50/90 border-amber-200/80 text-amber-900`,
    iconClass: "text-amber-600",
    xStart: 260,
    yStart: -85,
    startRotate: 16,
    icon: "labs",
  },
  {
    id: "rx-scan",
    enLabel: "RX PHOTO SCAN",
    bnLabel: "প্রেসক্রিপশন স্ক্যান",
    pillClass: `${PILL_SURFACE} bg-emerald-50/90 border-emerald-200/80 text-emerald-900`,
    iconClass: "text-emerald-600",
    xStart: -260,
    yStart: 90,
    startRotate: 14,
    icon: "scan",
  },
  {
    id: "bilingual",
    enLabel: "বাংলা & ENGLISH",
    bnLabel: "বাংলা ও ENGLISH",
    pillClass: `${PILL_SURFACE} bg-sky-50/90 border-sky-200/80 text-sky-900`,
    iconClass: "text-sky-600",
    xStart: -85,
    yStart: 120,
    startRotate: -12,
    icon: "bilingual",
  },
  {
    id: "private-memory",
    enLabel: "PRIVATE MEMORY",
    bnLabel: "প্রাইভেট মেমোরি",
    pillClass: `${PILL_SURFACE} bg-indigo-50/90 border-indigo-200/80 text-indigo-900`,
    iconClass: "text-indigo-600",
    xStart: 90,
    yStart: 120,
    startRotate: 10,
    icon: "privacy",
  },
  {
    id: "care-loop",
    enLabel: "CLINIC → LAB → OPD",
    bnLabel: "ক্লিনিক → ল্যাব → OPD",
    pillClass: `${PILL_SURFACE} bg-cyan-50/90 border-cyan-200/80 text-cyan-900`,
    iconClass: "text-cyan-600",
    xStart: 260,
    yStart: 95,
    startRotate: -15,
    icon: "flow",
  },
] as const;

function renderTagIcon(icon: TagConfig["icon"], iconClass: string) {
  const cls = `h-3.5 w-3.5 shrink-0 ${iconClass}`;
  switch (icon) {
    case "briefing":
      return <Clock className={cls} />;
    case "allergy":
      return <ShieldAlert className={cls} />;
    case "files":
      return <FileCheck2 className={cls} />;
    case "labs":
      return <FlaskConical className={cls} />;
    case "scan":
      return <Camera className={cls} />;
    case "bilingual":
      return <Globe className={cls} />;
    case "privacy":
      return <Lock className={cls} />;
    case "flow":
      return <ArrowRightLeft className={cls} />;
  }
}

interface ScrollTagsSectionProps {
  language: Language;
}

export function ScrollTagsSection({ language }: ScrollTagsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const t = TRANSLATIONS[language].landing;

  useLenis(() => {
    ScrollTrigger.update();
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const tagEls = gsap.utils.toArray<HTMLElement>(
        ".healp-scroll-tag",
        section
      );
      if (tagEls.length === 0) return;

      let active = true;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 92%",
          end: "top 28%",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      tagEls.forEach((tag, idx) => {
        const xStart = Number(tag.dataset.xs);
        const yStart = Number(tag.dataset.ys);
        const startRot = Number(tag.dataset.rot);

        tl.fromTo(
          tag,
          {
            x: xStart,
            y: yStart,
            rotation: startRot,
            opacity: 0,
            scale: 0.65,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
          },
          idx * 0.06
        );
      });

      ScrollTrigger.sort();
      ScrollTrigger.refresh();

      void document.fonts.ready.then(() => {
        if (active) {
          ScrollTrigger.refresh();
        }
      });

      return () => {
        active = false;
      };
    },
    { scope: sectionRef, dependencies: [language], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-10 overflow-hidden bg-transparent py-14 md:py-20 flex flex-col items-center justify-center"
    >
      <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.2em] text-[#00635D] text-center mb-6">
        {t.tagsBoardLabel}
      </p>

      <div className="w-full max-w-4xl mx-auto rounded-3xl bg-slate-50/60 border border-slate-200/70 p-8 md:p-10">
        <div className="flex flex-wrap gap-3.5 sm:gap-4 items-center justify-center">
          {TAG_CONFIGS.map((config) => (
            <div
              key={config.id}
              data-xs={config.xStart}
              data-ys={config.yStart}
              data-rot={config.startRotate}
              className={`healp-scroll-tag inline-flex items-center justify-center gap-2.5 px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold rounded-full tracking-wide will-change-transform ${config.pillClass}`}
            >
              <span className="w-7 h-7 rounded-full bg-white/90 shadow-xs flex items-center justify-center shrink-0">
                {renderTagIcon(config.icon, config.iconClass)}
              </span>
              <span>{language === "bn" ? config.bnLabel : config.enLabel}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
