"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { Clock, FileX2, Repeat2, ShieldAlert } from "lucide-react";
import type { Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface ProblemScrollCardsProps {
  lang: Language;
}

interface ProblemCardData {
  id: string;
  number: string;
  badgeClass: string;
  metricClass: string;
  imageUrl: string;
  fallbackGradient: string;
  icon: "files" | "labs" | "allergy" | "clock";
  en: {
    badge: string;
    title: string;
    description: string;
    metric: string;
    imageAlt: string;
  };
  bn: {
    badge: string;
    title: string;
    description: string;
    metric: string;
    imageAlt: string;
  };
}

const PROBLEM_CARDS: readonly ProblemCardData[] = [
  {
    id: "lost-files",
    number: "01",
    badgeClass: "bg-teal-50 border border-teal-200 text-[#00635D]",
    metricClass: "text-[#00635D]",
    imageUrl: "/images/paper-files-lost.jpg",
    fallbackGradient: "from-teal-50 via-slate-100 to-teal-100/70",
    icon: "files",
    en: {
      badge: "CONTINUITY GAP",
      title: "Paper files get lost",
      description:
        "OPD slips and discharge summaries are misplaced, torn, or left at home between hospital transfers.",
      metric: "RISK // LOST HISTORY",
      imageAlt: "Stacked medical clipboards and paper patient records",
    },
    bn: {
      badge: "ধারাবাহিকতার ঘাটতি",
      title: "কাগজের ফাইল হারিয়ে যায়",
      description:
        "এক হাসপাতাল থেকে অন্য হাসপাতালে যাওয়ার সময় OPD স্লিপ ও ডিসচার্জ সামারি প্রায়ই হারিয়ে যায়, ছিঁড়ে যায় বা বাড়িতে পড়ে থাকে।",
      metric: "ঝুঁকি // হারানো ইতিহাস",
      imageAlt: "কাগজের মেডিকেল ফাইল এবং ক্লিপবোর্ডের স্তূপ",
    },
  },
  {
    id: "repeated-tests",
    number: "02",
    badgeClass: "bg-slate-100 border border-slate-300 text-[#0F172A]",
    metricClass: "text-[#0F172A]",
    imageUrl:
      "https://images.unsplash.com/photo-1631556763178-b96af5e9993e?auto=format&fit=crop&w=1000&q=80",
    fallbackGradient: "from-slate-100 via-slate-50 to-teal-50/70",
    icon: "labs",
    en: {
      badge: "COST & DELAY",
      title: "Tests get repeated",
      description:
        "Without prior reports on hand, doctors re-order CBC panels and scans you already paid for weeks ago.",
      metric: "IMPACT // DUPLICATE LABS",
      imageAlt: "Clinical laboratory rack with blood test vials",
    },
    bn: {
      badge: "খরচ ও বিলম্ব",
      title: "একই টেস্ট বারবার হয়",
      description:
        "হাতে আগের রিপোর্ট না থাকায় কয়েক সপ্তাহ আগে টাকা দিয়ে করানো CBC ও স্ক্যান ডাক্তাররা আবার করাতে বলেন।",
      metric: "প্রভাব // পুনরাবৃত্ত ল্যাব টেস্ট",
      imageAlt: "ল্যাবরেটরিতে রক্ত পরীক্ষার টেস্ট টিউব",
    },
  },
  {
    id: "missed-allergies",
    number: "03",
    badgeClass: "bg-red-50 border border-red-200 text-[#E5484D]",
    metricClass: "text-[#E5484D]",
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1000&q=80",
    fallbackGradient: "from-red-50 via-rose-50/70 to-slate-100",
    icon: "allergy",
    en: {
      badge: "CRITICAL ALERT",
      title: "Allergies get missed",
      description:
        "Rushed consultations overlook severe drug allergies like Penicillin, triggering avoidable reactions.",
      metric: "ALERT // DRUG CLASH",
      imageAlt: "Prescription medicine bottles and capsules in pharmacy",
    },
    bn: {
      badge: "জরুরি সতর্কতা",
      title: "অ্যালার্জি চোখ এড়িয়ে যায়",
      description:
        "ব্যস্ত OPD-তে Penicillin-এর মতো তীব্র ওষুধের অ্যালার্জি চোখ এড়িয়ে যাওয়ায় অনাকাঙ্ক্ষিত পার্শ্বপ্রতিক্রিয়া ঘটতে পারে।",
      metric: "সতর্কতা // ওষুধের সংঘাত",
      imageAlt: "প্রেসক্রিপশনের ওষুধ ও ক্যাপসুল",
    },
  },
  {
    id: "opd-guesswork",
    number: "04",
    badgeClass: "bg-teal-50 border border-teal-200 text-[#00635D]",
    metricClass: "text-[#00635D]",
    imageUrl:
      "https://images.unsplash.com/photo-1758691462814-485c3672e447?auto=format&fit=crop&w=1000&q=80",
    fallbackGradient: "from-teal-50 via-slate-50 to-slate-100",
    icon: "clock",
    en: {
      badge: "TIME LOST",
      title: "3-minute OPD guesswork",
      description:
        "Doctors spend half the consultation deciphering faded handwritten prescriptions instead of treating the patient.",
      metric: "BOTTLENECK // NO BRIEFING",
      imageAlt: "Doctor with stethoscope in hospital consultation ward",
    },
    bn: {
      badge: "সময়ের অপচয়",
      title: "৩ মিনিটের OPD অনুমান",
      description:
        "রোগীর চিকিৎসার বদলে ঝাপসা হাতে লেখা প্রেসক্রিপশন পড়তেই ডাক্তারদের পরামর্শের অর্ধেক সময় চলে যায়।",
      metric: "বাধা // ব্রিফিং-হীনতা",
      imageAlt: "হাসপাতালে স্টেথোস্কোপ সহ ডাক্তারের পরামর্শ",
    },
  },
] as const;

function ProblemCardVisual({
  imageUrl,
  imageAlt,
  fallbackGradient,
  icon,
}: {
  imageUrl: string;
  imageAlt: string;
  fallbackGradient: string;
  icon: ProblemCardData["icon"];
}) {
  const [failed, setFailed] = useState(false);

  const Icon =
    icon === "files"
      ? FileX2
      : icon === "labs"
      ? Repeat2
      : icon === "allergy"
      ? ShieldAlert
      : Clock;

  const iconColor =
    icon === "allergy"
      ? "text-[#E5484D]"
      : icon === "labs"
      ? "text-[#0F172A]"
      : "text-[#00635D]";

  return (
    <div
      className={`relative h-56 sm:h-64 md:h-full w-full rounded-2xl border border-slate-200 overflow-hidden bg-gradient-to-br ${fallbackGradient} flex items-center justify-center`}
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <Icon className={`h-12 w-12 opacity-25 ${iconColor}`} />
      </div>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={imageAlt}
          onError={() => setFailed(true)}
          className="relative z-10 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function ProblemScrollCards({ lang }: ProblemScrollCardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useLenis(() => {
    ScrollTrigger.update();
  });

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const cardEls = gsap.utils.toArray<HTMLElement>(
        ".healp-problem-card",
        container
      );
      if (cardEls.length === 0) return;

      let active = true;

      cardEls.forEach((card, index) => {
        const cardHeight = card.offsetHeight || 460;
        const pinDuration = (cardEls.length - 1 - index) * cardHeight + 350;

        ScrollTrigger.create({
          trigger: card,
          start: "top top",
          end: `+=${pinDuration}`,
          pin: true,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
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
    { scope: containerRef, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <section className="relative z-10 bg-transparent pt-6 pb-36">
      <div
        ref={containerRef}
        className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8"
      >
        {PROBLEM_CARDS.map((card, index) => {
          const copy = lang === "bn" ? card.bn : card.en;
          return (
            <div key={card.id} className="healp-problem-card pt-24 pb-4">
              <article
                style={{ top: `${index * 36}px` }}
                className="relative rounded-3xl bg-white border border-slate-200 shadow-[0_16px_45px_rgba(15,23,42,0.08)] p-6 sm:p-8 md:p-10 md:h-[360px] grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center"
              >
                {/* Left Content */}
                <div className="md:col-span-7 flex flex-col justify-between h-full space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wider uppercase ${card.badgeClass}`}
                      >
                        {copy.badge}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#64748B]">
                        {card.number} / 04
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
                      {copy.title}
                    </h3>

                    <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                      {copy.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span
                      className={`font-mono text-xs font-extrabold tracking-wider uppercase ${card.metricClass}`}
                    >
                      {copy.metric}
                    </span>
                  </div>
                </div>

                {/* Right Clinical Image */}
                <div className="md:col-span-5 h-full">
                  <ProblemCardVisual
                    key={card.imageUrl}
                    imageUrl={card.imageUrl}
                    imageAlt={copy.imageAlt}
                    fallbackGradient={card.fallbackGradient}
                    icon={card.icon}
                  />
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
