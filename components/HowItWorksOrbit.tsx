"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { Camera, CreditCard, FileText, ShieldAlert } from "lucide-react";
import type { Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface HowItWorksOrbitProps {
  lang: Language;
}

interface OrbitCardData {
  id: string;
  cornerClass: string;
  cornerOffset: { x: string; y: string; rotation: number };
  accentColor: string;
  accentShadow: string;
  badgeClass: string;
  imageUrl: string;
  icon: "capture" | "id" | "briefing" | "guard";
  en: {
    stepBadge: string;
    title: string;
    description: string;
    readyLabel: string;
    imageAlt: string;
  };
  bn: {
    stepBadge: string;
    title: string;
    description: string;
    readyLabel: string;
    imageAlt: string;
  };
}

const ORBIT_CARDS: readonly OrbitCardData[] = [
  {
    id: "capture",
    cornerClass: "orbit-card-0",
    cornerOffset: { x: "-15vw", y: "-35vh", rotation: -18 },
    accentColor: "#00635D",
    accentShadow: "0 22px 50px rgba(0, 99, 93, 0.16)",
    badgeClass: "bg-teal-50 border border-teal-200 text-[#00635D]",
    imageUrl: "/images/capture-visit-scan.jpg",
    icon: "capture",
    en: {
      stepBadge: "STEP // 01 · CAPTURE",
      title: "Capture Any Visit",
      description:
        "Snap a photo of a handwritten prescription or enter visit notes in English or বাংলা.",
      readyLabel: "[ READY TO SCAN ]",
      imageAlt: "Scanning a handwritten medical prescription with a smartphone",
    },
    bn: {
      stepBadge: "ধাপ // ০১ · সংগ্রহ",
      title: "যেকোনো ভিজিট সংরক্ষণ",
      description:
        "হাতে লেখা প্রেসক্রিপশনের ছবি তুলুন অথবা ইংরেজি বা বাংলায় ভিজিট নোট লিখুন।",
      readyLabel: "[ স্ক্যানের জন্য প্রস্তুত ]",
      imageAlt: "স্মার্টফোনে হাতে লেখা প্রেসক্রিপশন স্ক্যান করার দৃশ্য",
    },
  },
  {
    id: "portable-id",
    cornerClass: "orbit-card-1",
    cornerOffset: { x: "52vw", y: "-38vh", rotation: 12 },
    accentColor: "#00635D",
    accentShadow: "0 22px 50px rgba(0, 99, 93, 0.16)",
    badgeClass: "bg-teal-50 border border-teal-200 text-[#00635D]",
    imageUrl:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80",
    icon: "id",
    en: {
      stepBadge: "STEP // 02 · PORTABLE ID",
      title: "One HealP ID",
      description:
        "Diagnoses, labs, and allergies stay linked to one private patient HealP ID.",
      readyLabel: "[ READY TO SCAN ]",
      imageAlt: "Doctor holding digital patient record smartphone profile",
    },
    bn: {
      stepBadge: "ধাপ // ০২ · বহনযোগ্য ID",
      title: "একটি HealP ID",
      description:
        "রোগ নির্ণয়, ল্যাব রিপোর্ট এবং অ্যালার্জি একটি ব্যক্তিগত রোগীর HealP ID-তে যুক্ত থাকে।",
      readyLabel: "[ স্ক্যানের জন্য প্রস্তুত ]",
      imageAlt: "স্মার্টফোনে ডিজিটাল রোগীর প্রোফাইল দেখাচ্ছেন ডাক্তার",
    },
  },
  {
    id: "briefing",
    cornerClass: "orbit-card-2",
    cornerOffset: { x: "-42vw", y: "38vh", rotation: -12 },
    accentColor: "#00635D",
    accentShadow: "0 22px 50px rgba(0, 99, 93, 0.16)",
    badgeClass: "bg-teal-50 border border-teal-200 text-[#00635D]",
    imageUrl:
      "https://images.unsplash.com/photo-1666886573531-48d2e3c2b684?auto=format&fit=crop&w=900&q=80",
    icon: "briefing",
    en: {
      stepBadge: "STEP // 03 · BRIEFING",
      title: "30-Sec Briefing",
      description:
        "Your next doctor at any clinic or hospital sees a structured clinical summary immediately.",
      readyLabel: "[ READY TO SCAN ]",
      imageAlt: "Doctors reviewing a structured patient briefing on a clinic tablet",
    },
    bn: {
      stepBadge: "ধাপ // ০৩ · ব্রিফিং",
      title: "৩০-সেকেন্ড ব্রিফিং",
      description:
        "যেকোনো ক্লিনিক বা হাসপাতালে আপনার পরবর্তী ডাক্তার তাৎক্ষণিক গোছানো চিকিৎসা সারাংশ দেখতে পান।",
      readyLabel: "[ স্ক্যানের জন্য প্রস্তুত ]",
      imageAlt: "ক্লিনিক ট্যাবলেটে রোগীর চিকিৎসা সারাংশ পর্যালোচনা করছেন ডাক্তার",
    },
  },
  {
    id: "safety-guard",
    cornerClass: "orbit-card-3",
    cornerOffset: { x: "15vw", y: "35vh", rotation: 18 },
    accentColor: "#E5484D",
    accentShadow: "0 22px 50px rgba(229, 72, 77, 0.16)",
    badgeClass: "bg-red-50 border border-red-200 text-[#E5484D]",
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
    icon: "guard",
    en: {
      stepBadge: "STEP // 04 · SAFETY GUARD",
      title: "Clash & Lab Guard",
      description:
        "Instant Penicillin allergy alerts and duplicate CBC warnings before prescribing.",
      readyLabel: "[ READY TO SCAN ]",
      imageAlt: "Prescription tablets checked for allergy clashes and duplicate tests",
    },
    bn: {
      stepBadge: "ধাপ // ০৪ · সুরক্ষা প্রহরী",
      title: "অ্যালার্জি ও টেস্ট সুরক্ষা",
      description:
        "ওষুধ লেখার আগেই তাৎক্ষণিক Penicillin অ্যালার্জি সতর্কতা এবং পুনরাবৃত্ত CBC টেস্ট চিহ্নিত করে।",
      readyLabel: "[ স্ক্যানের জন্য প্রস্তুত ]",
      imageAlt: "অ্যালার্জি ও নিরাপত্তা যাচাইয়ের জন্য ওষুধের প্যাক",
    },
  },
] as const;

function OrbitCardPhoto({
  imageUrl,
  imageAlt,
  icon,
  revealedByDefault = false,
}: {
  imageUrl: string;
  imageAlt: string;
  icon: OrbitCardData["icon"];
  revealedByDefault?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  const Icon =
    icon === "capture"
      ? Camera
      : icon === "id"
      ? CreditCard
      : icon === "briefing"
      ? FileText
      : ShieldAlert;

  return (
    <>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-50">
        <Icon
          className={`h-8 w-8 opacity-25 ${
            icon === "guard" ? "text-[#E5484D]" : "text-[#00635D]"
          }`}
        />
      </div>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={imageUrl}
          src={imageUrl}
          alt={imageAlt}
          onError={() => setFailed(true)}
          className={`${
            revealedByDefault ? "opacity-100" : "card-image"
          } relative z-10 h-full w-full object-cover will-change-transform`}
        />
      )}
    </>
  );
}

export function HowItWorksOrbit({ lang }: HowItWorksOrbitProps) {
  const scrollSectionRef = useRef<HTMLElement>(null);

  useLenis(() => {
    ScrollTrigger.update();
  });

  useGSAP(
    () => {
      const section = scrollSectionRef.current;
      if (!section) return;

      let active = true;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const cards = ORBIT_CARDS.map((card) =>
          section.querySelector<HTMLElement>(`.${card.cornerClass}`)
        );
        if (cards.some((card) => !card)) return;

        ORBIT_CARDS.forEach((cardData, idx) => {
          const el = cards[idx];
          if (!el) return;
          gsap.set(el, {
            x: cardData.cornerOffset.x,
            y: cardData.cornerOffset.y,
            rotation: cardData.cornerOffset.rotation,
            scale: 0.75,
          });
        });

        gsap.set(".card-image", { opacity: 0, scale: 0.9 });
        gsap.set(".ready-overlay", { opacity: 1 });
        gsap.set(".timeline-track", { scaleX: 0, opacity: 0 });
        gsap.set(".playhead-line", { left: "5%", scaleY: 0, opacity: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 0.6,
            start: "top top",
            end: "+=2600",
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // Phase 1: Converge all 4 corner cards into a clean horizontal row + reveal track
        tl.to(
          cards,
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 1,
            ease: "power2.out",
          },
          0
        ).to(
          ".timeline-track",
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.55,
            ease: "power2.out",
          },
          0.55
        );

        // Phase 2: Extend playhead and sweep from 5% to 95%, spotlighting each card
        tl.to(
          ".playhead-line",
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.25,
            ease: "power2.out",
          },
          1.05
        ).to(
          ".playhead-line",
          {
            left: "95%",
            duration: 2.6,
            ease: "none",
          },
          1.25
        );

        const crossTimes = [1.4, 2.05, 2.7, 3.35] as const;

        ORBIT_CARDS.forEach((cardData, idx) => {
          const cardEl = cards[idx];
          if (!cardEl) return;
          const tAt = crossTimes[idx];
          const cardImage = cardEl.querySelector<HTMLElement>(".card-image");
          const readyOverlay =
            cardEl.querySelector<HTMLElement>(".ready-overlay");

          tl.to(
            cardEl,
            {
              scale: 1.07,
              borderColor: cardData.accentColor,
              boxShadow: cardData.accentShadow,
              zIndex: 25,
              duration: 0.35,
              ease: "power2.out",
            },
            tAt
          );

          if (readyOverlay) {
            tl.to(
              readyOverlay,
              { opacity: 0, duration: 0.25, ease: "power2.out" },
              tAt + 0.05
            );
          }

          if (cardImage) {
            tl.to(
              cardImage,
              {
                opacity: 1,
                scale: 1.05,
                duration: 0.4,
                ease: "power2.out",
              },
              tAt + 0.05
            );
          }

          // Return scale to 1 as playhead moves onto the next card (keep photo visible)
          tl.to(
            cardEl,
            {
              scale: 1,
              borderColor: "#E2E8F0",
              boxShadow: "0 12px 35px rgba(15,23,42,0.07)",
              zIndex: 20,
              duration: 0.35,
              ease: "power2.inOut",
            },
            tAt + 0.55
          );
        });

        // Phase 3: Retract playhead and slide the row smoothly out
        tl.to(
          ".playhead-line",
          {
            scaleY: 0,
            opacity: 0,
            duration: 0.25,
            ease: "power2.in",
          },
          4.15
        )
          .to(
            ".timeline-track",
            {
              opacity: 0,
              duration: 0.25,
              ease: "power2.in",
            },
            4.15
          )
          .to(
            ".orbit-row",
            {
              xPercent: -130,
              opacity: 0,
              duration: 0.9,
              ease: "power2.in",
            },
            4.3
          );
      });

      mm.add("(max-width: 767px)", () => {
        gsap.from(".mobile-orbit-card", {
          y: 22,
          opacity: 0,
          duration: 0.55,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".mobile-orbit-list",
            start: "top 86%",
            once: true,
          },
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
        mm.revert();
      };
    },
    { scope: scrollSectionRef, dependencies: [lang], revertOnUpdate: true }
  );

  const headingPrefix = lang === "bn" ? "HealP কীভাবে " : "How HealP ";
  const headingHighlight = lang === "bn" ? "কাজ করে" : "Works";
  const subheading =
    lang === "bn"
      ? "প্রথম ক্লিনিক ভিজিট থেকে নিরাপদ পরবর্তী চিকিৎসা পর্যন্ত চারটি সহজ ধাপ।"
      : "Four seamless stages from first clinic visit to safer follow-up care.";

  return (
    <div id="how-it-works" className="relative z-10 bg-white">
      <section
        ref={scrollSectionRef}
        className="relative bg-white text-[#0F172A] overflow-hidden py-16 md:py-0"
      >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 md:min-h-screen md:flex md:flex-col md:justify-center md:pt-24 md:pb-12">
        {/* Crisp Header */}
        <div className="max-w-2xl space-y-2 mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            {headingPrefix}
            <span className="text-[#00635D]">{headingHighlight}</span>
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">{subheading}</p>
        </div>

        {/* Desktop Orbit Stage */}
        <div className="hidden md:block relative w-full py-6">
          {/* Horizontal Track */}
          <div
            aria-hidden="true"
            className="timeline-track pointer-events-none absolute left-[4%] right-[4%] top-1/2 -translate-y-1/2 h-[2px] bg-slate-200 origin-left z-10"
          />

          {/* Sweeping Vertical Teal Playhead */}
          <div
            aria-hidden="true"
            className="playhead-line pointer-events-none absolute top-0 bottom-0 w-[3px] rounded-full bg-[#00635D] shadow-[0_0_16px_rgba(0,99,93,0.45)] z-30 origin-center"
          >
            <span className="block h-2.5 w-2.5 rounded-full bg-[#00635D] -translate-x-[3.5px] -translate-y-1 shadow-sm" />
          </div>

          {/* 4 Orbit Cards */}
          <div className="orbit-row relative z-20 grid grid-cols-4 gap-5 items-stretch">
            {ORBIT_CARDS.map((card) => {
              const copy = lang === "bn" ? card.bn : card.en;
              return (
                <article
                  key={card.id}
                  className={`${card.cornerClass} rounded-3xl bg-white border border-slate-200 shadow-[0_12px_35px_rgba(15,23,42,0.07)] p-5 flex flex-col justify-between gap-4 will-change-transform`}
                >
                  <div className="space-y-2.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 font-mono text-[10px] font-extrabold tracking-wider uppercase ${card.badgeClass}`}
                    >
                      {copy.stepBadge}
                    </span>
                    <h3 className="text-lg font-extrabold tracking-tight text-[#0F172A]">
                      {copy.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">
                      {copy.description}
                    </p>
                  </div>

                  {/* Image Reveal Window */}
                  <div className="relative h-40 w-full rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
                    <OrbitCardPhoto
                      imageUrl={card.imageUrl}
                      imageAlt={copy.imageAlt}
                      icon={card.icon}
                    />
                    <div className="ready-overlay absolute inset-0 z-20 flex items-center justify-center bg-slate-50/95 backdrop-blur-sm">
                      <span className="font-mono text-[11px] font-extrabold tracking-[0.16em] text-[#00635D]">
                        {copy.readyLabel}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Mobile Clean Vertical Stack */}
        <div className="mobile-orbit-list md:hidden grid grid-cols-1 gap-6">
          {ORBIT_CARDS.map((card) => {
            const copy = lang === "bn" ? card.bn : card.en;
            return (
              <article
                key={card.id}
                className="mobile-orbit-card rounded-3xl bg-white border border-slate-200 shadow-[0_12px_35px_rgba(15,23,42,0.07)] p-6 space-y-4"
              >
                <div className="space-y-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-[10px] font-extrabold tracking-wider uppercase ${card.badgeClass}`}
                  >
                    {copy.stepBadge}
                  </span>
                  <h3 className="text-lg font-extrabold tracking-tight text-[#0F172A]">
                    {copy.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    {copy.description}
                  </p>
                </div>

                <div className="relative h-48 w-full rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
                  <OrbitCardPhoto
                    imageUrl={card.imageUrl}
                    imageAlt={copy.imageAlt}
                    icon={card.icon}
                    revealedByDefault
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
    </div>
  );
}
