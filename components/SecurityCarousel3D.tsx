"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import {
  ArrowRight,
  Building2,
  FileCheck2,
  Lock,
  Server,
  ShieldAlert,
  UserCheck,
  X,
} from "lucide-react";
import type { Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface SecurityCarousel3DProps {
  lang: Language;
}

interface SecurityCardData {
  id: string;
  number: string;
  accentHex: string;
  badgeStyle: {
    backgroundColor: string;
    borderColor: string;
    color: string;
  };
  imageUrl: string;
  icon: "lock" | "ownership" | "consent" | "portability" | "server" | "guard";
  en: {
    badge: string;
    title: string;
    description: string;
    specs: string;
    detailHeading: string;
    detailExtra: string;
    imageAlt: string;
  };
  bn: {
    badge: string;
    title: string;
    description: string;
    specs: string;
    detailHeading: string;
    detailExtra: string;
    imageAlt: string;
  };
}

const SECURITY_CARDS: readonly SecurityCardData[] = [
  {
    id: "encrypted-storage",
    number: "01",
    accentHex: "#00635D",
    badgeStyle: {
      backgroundColor: "#ECFDF8",
      borderColor: "#99F6E4",
      color: "#00635D",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
    icon: "lock",
    en: {
      badge: "ISOLATION",
      title: "Encrypted Private Storage",
      description:
        "Each patient gets an isolated, encrypted memory space separated strictly by their HealP ID—never mixed into shared records.",
      specs: "SCOPE // PER-PATIENT ID · ENCRYPTION // TLS + ISOLATED",
      detailHeading: "Strict Per-Patient Space Isolation",
      detailExtra:
        "Every clinical encounter, allergy, and medication list is written into an isolated patient namespace so records never bleed across profiles.",
      imageAlt: "Encrypted server infrastructure storing isolated medical memory",
    },
    bn: {
      badge: "বিচ্ছিন্ন সুরক্ষা",
      title: "এনক্রিপ্টেড প্রাইভেট স্টোরেজ",
      description:
        "প্রতিটি রোগীর তথ্য তাদের HealP ID দ্বারা পৃথক করা এনক্রিপ্টেড মেমোরি স্পেসে থাকে—কখনোই অন্য রেকর্ডের সাথে মিশে যায় না।",
      specs: "পরিধি // রোগী-ভিত্তিক ID · এনক্রিপশন // TLS + ISOLATED",
      detailHeading: "প্রতিটি রোগীর জন্য আলাদা মেমোরি স্পেস",
      detailExtra:
        "প্রতিটি ভিজিট, অ্যালার্জি ও ওষুধের তালিকা সম্পূর্ণ পৃথক রোগীর স্পেসে সংরক্ষিত থাকে।",
      imageAlt: "সুরক্ষিত সার্ভার অবকাঠামো",
    },
  },
  {
    id: "patient-control",
    number: "02",
    accentHex: "#0F766E",
    badgeStyle: {
      backgroundColor: "#F0FDFA",
      borderColor: "#99F6E4",
      color: "#0F766E",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80",
    icon: "ownership",
    en: {
      badge: "OWNERSHIP",
      title: "Patient-Controlled Access",
      description:
        "Review every saved note, update stopped medications, or permanently erase your history with a single click.",
      specs: "ACCESS // PATIENT-FIRST · ERASE // 1-CLICK WIPE",
      detailHeading: "Full Ownership & One-Click Erasure",
      detailExtra:
        "Inspect everything stored in your timeline, correct outdated doses when treatment changes, or wipe the entire memory space permanently anytime.",
      imageAlt: "Patient health records controlled securely on a smartphone",
    },
    bn: {
      badge: "মালিকানা",
      title: "রোগী-নিয়ন্ত্রিত অ্যাক্সেস",
      description:
        "সংরক্ষিত সব নোট দেখুন, বন্ধ হওয়া ওষুধ আপডেট করুন বা এক ক্লিকে সম্পূর্ণ ইতিহাস স্থায়ীভাবে মুছে ফেলুন।",
      specs: "অ্যাক্সেস // রোগী-প্রথম · মুছে ফেলা // ১-ক্লিক ইরেজ",
      detailHeading: "সম্পূর্ণ নিয়ন্ত্রণ ও এক-ক্লিকে মুছে ফেলা",
      detailExtra:
        "চিকিৎসা পরিবর্তনের সাথে পুরোনো ওষুধ সংশোধন করুন বা যেকোনো সময় সম্পূর্ণ ইতিহাস স্থায়ীভাবে মুছে দিন।",
      imageAlt: "স্মার্টফোনে রোগীর স্বাস্থ্য রেকর্ড নিয়ন্ত্রণ",
    },
  },
  {
    id: "explicit-consent",
    number: "03",
    accentHex: "#0F172A",
    badgeStyle: {
      backgroundColor: "#F1F5F9",
      borderColor: "#CBD5E1",
      color: "#0F172A",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1666886573440-16ac24f89e31?auto=format&fit=crop&w=900&q=80",
    icon: "consent",
    en: {
      badge: "CONSENT",
      title: "Explicit Consent First",
      description:
        "No clinical visit, prescription scan, or lab report is saved or shared with a doctor without explicit patient confirmation.",
      specs: "SHARING // OPT-IN ONLY · AUDIT // CONSENT LOGGED",
      detailHeading: "Consent Gate Before Every Save",
      detailExtra:
        "Mandatory consent confirmation blocks unapproved intake writes, while AI draft scans always require manual review before storing.",
      imageAlt: "Clinicians reviewing care options with patient consent",
    },
    bn: {
      badge: "সম্মতি",
      title: "আগে স্পষ্ট সম্মতি",
      description:
        "রোগীর স্পষ্ট সম্মতি ছাড়া কোনো ভিজিট, প্রেসক্রিপশন স্ক্যান বা ল্যাব রিপোর্ট সংরক্ষণ বা শেয়ার করা হয় না।",
      specs: "শেয়ারিং // অপ্ট-ইন · অডিট // সম্মতি সংরক্ষিত",
      detailHeading: "সংরক্ষণের আগে বাধ্যতামূলক সম্মতি",
      detailExtra:
        "রোগীর সম্মতি ছাড়া কোনো তথ্য সেভ হয় না এবং স্ক্যান করা ড্রাফট যাচাইয়ের পরই সংরক্ষিত হয়।",
      imageAlt: "রোগীর সম্মতিতে চিকিৎসা পর্যালোচনা",
    },
  },
  {
    id: "zero-lockin",
    number: "04",
    accentHex: "#0284C7",
    badgeStyle: {
      backgroundColor: "#F0F9FF",
      borderColor: "#BAE6FD",
      color: "#0284C7",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1519494140681-8b17d830a3e9?auto=format&fit=crop&w=900&q=80",
    icon: "portability",
    en: {
      badge: "PORTABILITY",
      title: "Zero Hospital Lock-In",
      description:
        "Your medical history travels seamlessly between any primary clinic, diagnostic lab, or referral hospital—never trapped in one portal.",
      specs: "PORTABILITY // ANY CLINIC · FORMAT // STRUCTURED",
      detailHeading: "Portable Across Any Care Setting",
      detailExtra:
        "Structured clinical handoff summaries follow the patient ID rather than staying locked inside a single facility's local paper or legacy database.",
      imageAlt: "Bright modern hospital hallway connected by portable care memory",
    },
    bn: {
      badge: "বহনযোগ্যতা",
      title: "হাসপাতাল লক-ইন মুক্ত",
      description:
        "আপনার চিকিৎসা ইতিহাস যেকোনো ক্লিনিক, ল্যাব বা রেফারেল হাসপাতালের মধ্যে সহজে যাতায়াত করে—এক জায়গায় আটকে থাকে না।",
      specs: "বহনযোগ্যতা // যেকোনো ক্লিনিক · ফরম্যাট // সুবিন্যস্ত",
      detailHeading: "সব স্বাস্থ্যকেন্দ্রে বহনযোগ্য ইতিহাস",
      detailExtra:
        "রোগীর HealP ID-এর সাথে সুসংগঠিত ইতিহাস যুক্ত থাকায় যেকোনো নতুন ডাক্তারের সাথে তাৎক্ষণিক সমন্বয় সম্ভব।",
      imageAlt: "আধুনিক হাসপাতালের করিডোর",
    },
  },
  {
    id: "server-privacy",
    number: "05",
    accentHex: "#00635D",
    badgeStyle: {
      backgroundColor: "#ECFDF8",
      borderColor: "#99F6E4",
      color: "#00635D",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80",
    icon: "server",
    en: {
      badge: "ZERO EXPOSURE",
      title: "Server-Side Privacy Shield",
      description:
        "All memory reads and writes execute strictly on the server—no raw database keys or private tokens are ever exposed to the browser.",
      specs: "RUNTIME // SERVER-ONLY · TOKENS // ZERO CLIENT LEAK",
      detailHeading: "Protected Server-Only Execution",
      detailExtra:
        "Memory SDK calls, credentials, and prompt contexts stay isolated inside Next.js server route handlers—never shipped in client JavaScript bundles.",
      imageAlt: "Protected server-side code execution shielding patient tokens",
    },
    bn: {
      badge: "শূন্য প্রকাশ",
      title: "সার্ভার-সাইড প্রাইভেসি শিল্ড",
      description:
        "সমস্ত মেমোরি রিড ও রাইট শুধুমাত্র সার্ভারে সম্পন্ন হয়—কোনো প্রাইভেট কী বা টোকেন কখনো ব্রাউজারে প্রকাশ হয় না।",
      specs: "রানটাইম // সার্ভার-অনলি · টোকেন // শূন্য ক্লায়েন্ট লিক",
      detailHeading: "সম্পূর্ণ সার্ভার-সাইড নিরাপত্তা",
      detailExtra:
        "সমস্ত API কী এবং মেমোরি কল কেবল সার্ভার রাউটের ভেতরেই চলে, ব্রাউজারে কখনোই আসে না।",
      imageAlt: "সুরক্ষিত সার্ভার-সাইড কোড",
    },
  },
  {
    id: "safety-guardrails",
    number: "06",
    accentHex: "#E5484D",
    badgeStyle: {
      backgroundColor: "#FEF2F2",
      borderColor: "#FECACA",
      color: "#E5484D",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
    icon: "guard",
    en: {
      badge: "SAFETY GUARD",
      title: "Clinical Safety Guardrails",
      description:
        "Automated allergy-clash warnings and duplicate-test checks alert doctors before prescribing, while keeping clinicians in full control.",
      specs: "ALERTS // REAL-TIME CLASH · CHECK // DUPLICATE LABS",
      detailHeading: "Real-Time Drug Clash & Duplicate Protection",
      detailExtra:
        "Cross-checks proposed prescriptions against stored allergies (including drug-class links like Amoxicillin vs. Penicillin) and highlights recent identical lab panels.",
      imageAlt: "Medication packs checked against automated clinical safety rules",
    },
    bn: {
      badge: "সুরক্ষা প্রহরী",
      title: "ক্লিনিক্যাল সেফটি গার্ডরেল",
      description:
        "স্বয়ংক্রিয় অ্যালার্জি সংঘাত ও ডুপ্লিকেট টেস্ট সতর্কতা ওষুধ লেখার আগেই ডাক্তারকে সতর্ক করে, চূড়ান্ত সিদ্ধান্ত ডাক্তারের হাতেই থাকে।",
      specs: "সতর্কতা // তাৎক্ষণিক সংঘাত · যাচাই // পুনরাবৃত্ত ল্যাব",
      detailHeading: "ওষুধের সংঘাত ও অপ্রয়োজনীয় টেস্ট প্রতিরোধ",
      detailExtra:
        "নতুন ওষুধ লেখার আগেই পূর্ববর্তী অ্যালার্জি এবং সাম্প্রতিক একই ল্যাব পরীক্ষার সাথে তুলনা করে সতর্কতা দেখায়।",
      imageAlt: "ওষুধের নিরাপত্তা যাচাই",
    },
  },
] as const;

function CardVisual({
  imageUrl,
  imageAlt,
  icon,
  accentHex,
}: {
  imageUrl: string;
  imageAlt: string;
  icon: SecurityCardData["icon"];
  accentHex: string;
}) {
  const [failed, setFailed] = useState(false);

  const Icon =
    icon === "lock"
      ? Lock
      : icon === "ownership"
      ? UserCheck
      : icon === "consent"
      ? FileCheck2
      : icon === "portability"
      ? Building2
      : icon === "server"
      ? Server
      : ShieldAlert;

  return (
    <div className="relative h-40 w-full rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <Icon className="h-9 w-9 opacity-25" style={{ color: accentHex }} />
      </div>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={imageUrl}
          src={imageUrl}
          alt={imageAlt}
          onError={() => setFailed(true)}
          className="relative z-10 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function SecurityCarousel3D({ lang }: SecurityCarousel3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLElement>(null);
  const wrapperBgRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const detailIdxRef = useRef<number | null>(null);
  const hadDetailOpenRef = useRef(false);

  const [activeIdx, setActiveIdx] = useState(0);
  const [detailIdx, setDetailIdx] = useState<number | null>(null);

  const patientsHref = lang === "bn" ? "/patients?lang=bn" : "/patients";
  const cardCount = SECURITY_CARDS.length;

  useLenis(() => {
    ScrollTrigger.update();
  });

  function applyCoverflowLayout(progress: number, skipIfDetailOpen = true) {
    if (skipIfDetailOpen && detailIdxRef.current !== null) return;
    const pinSection = pinSectionRef.current;
    if (!pinSection) return;

    const cardEls = gsap.utils.toArray<HTMLElement>(
      ".security-3d-card",
      pinSection
    );
    if (cardEls.length === 0) return;

    const isDesktop = window.innerWidth >= 768;
    const spreadX = isDesktop ? 250 : 155;
    const floatIdx = progress * (cardEls.length - 1);

    cardEls.forEach((cardEl, idx) => {
      const offset = idx - floatIdx;
      const absOffset = Math.abs(offset);

      gsap.to(cardEl, {
        x: offset * spreadX,
        z: -Math.min(absOffset, 3) * 140,
        rotationY: Math.max(-34, Math.min(34, -offset * 22)),
        scale: Math.max(0.72, 1 - absOffset * 0.14),
        opacity: absOffset > 2.5 ? 0 : Math.max(0.28, 1 - absOffset * 0.3),
        zIndex: Math.round(30 - absOffset * 5),
        duration: 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  }

  const { contextSafe } = useGSAP(
    () => {
      const pinSection = pinSectionRef.current;
      if (!pinSection) return;

      let active = true;

      applyCoverflowLayout(0, false);

      ScrollTrigger.create({
        trigger: pinSection,
        pin: true,
        scrub: 1,
        start: "top top",
        end: "+=3000",
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const nextActive = Math.min(
            cardCount - 1,
            Math.max(0, Math.round(self.progress * (cardCount - 1)))
          );
          setActiveIdx((prev) => (prev === nextActive ? prev : nextActive));

          if (detailIdxRef.current !== null) {
            detailIdxRef.current = null;
            setDetailIdx(null);
          }

          applyCoverflowLayout(self.progress, false);

          const accent = SECURITY_CARDS[nextActive]?.accentHex ?? "#00635D";
          if (wrapperBgRef.current) {
            gsap.to(wrapperBgRef.current, {
              background: `radial-gradient(circle at 50% 48%, ${accent}, transparent 65%)`,
              duration: 0.45,
              overwrite: "auto",
            });
          }
        },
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
    { scope: wrapperRef, dependencies: [lang], revertOnUpdate: true }
  );

  const handleCardMouseMove = contextSafe(
    (idx: number, event: React.MouseEvent<HTMLDivElement>) => {
      if (idx !== activeIdx || detailIdx !== null) return;
      const cardEl = event.currentTarget;
      const rect = cardEl.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;

      gsap.to(cardEl, {
        rotationY: relX * 14,
        rotationX: -relY * 12,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  );

  const handleCardMouseLeave = contextSafe(
    (idx: number, event: React.MouseEvent<HTMLDivElement>) => {
      if (idx !== activeIdx || detailIdx !== null) return;
      const cardEl = event.currentTarget;
      gsap.to(cardEl, {
        rotationY: 0,
        rotationX: 0,
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  );

  useEffect(() => {
    detailIdxRef.current = detailIdx;
    const pinSection = pinSectionRef.current;
    if (!pinSection) return;

    const cardEls = gsap.utils.toArray<HTMLElement>(
      ".security-3d-card",
      pinSection
    );
    if (cardEls.length === 0) return;

    if (detailIdx !== null) {
      hadDetailOpenRef.current = true;
      const isDesktop = window.innerWidth >= 768;

      cardEls.forEach((cardEl, i) => {
        if (i === detailIdx) {
          gsap.to(cardEl, {
            x: isDesktop ? "-25vw" : 0,
            z: 50,
            rotationY: 0,
            rotationX: 0,
            scale: isDesktop ? 1.04 : 1,
            opacity: 1,
            zIndex: 45,
            duration: 0.55,
            ease: "power3.out",
            overwrite: "auto",
          });
        } else {
          gsap.to(cardEl, {
            opacity: 0.18,
            scale: 0.72,
            duration: 0.4,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      });
    } else if (hadDetailOpenRef.current) {
      hadDetailOpenRef.current = false;
      const isDesktop = window.innerWidth >= 768;
      const spreadX = isDesktop ? 250 : 155;
      const floatIdx = progressRef.current * (cardEls.length - 1);

      cardEls.forEach((cardEl, i) => {
        const offset = i - floatIdx;
        const absOffset = Math.abs(offset);

        gsap.to(cardEl, {
          x: offset * spreadX,
          z: -Math.min(absOffset, 3) * 140,
          rotationY: Math.max(-34, Math.min(34, -offset * 22)),
          scale: Math.max(0.72, 1 - absOffset * 0.14),
          opacity: absOffset > 2.5 ? 0 : Math.max(0.28, 1 - absOffset * 0.3),
          zIndex: Math.round(30 - absOffset * 5),
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    }
  }, [detailIdx]);

  function openDetail(idx: number) {
    if (idx !== activeIdx) return;
    setDetailIdx(idx);
  }

  function closeDetail() {
    setDetailIdx(null);
  }

  const activeDetailCard =
    detailIdx !== null ? SECURITY_CARDS[detailIdx] : null;
  const activeDetailCopy = activeDetailCard
    ? lang === "bn"
      ? activeDetailCard.bn
      : activeDetailCard.en
    : null;

  const headingPrefix = lang === "bn" ? "সুরক্ষা ও " : "Security & ";
  const headingHighlight = lang === "bn" ? "রোগীর নিয়ন্ত্রণ" : "Patient Control";
  const interactionCue =
    lang === "bn"
      ? "স্ক্রল করে দেখুন · বিস্তারিত দেখতে সক্রিয় কার্ডে ক্লিক করুন"
      : "Scroll to browse · Click active card to inspect";

  return (
    <div id="security" ref={wrapperRef} className="relative z-10 bg-white">
      <section
        ref={pinSectionRef}
        className="relative bg-white text-[#0F172A] min-h-screen overflow-hidden flex flex-col justify-between pt-24 pb-10 px-4 sm:px-6 lg:px-8"
      >
        {/* Ultra-subtle clinical background tint */}
        <div
          ref={wrapperBgRef}
          aria-hidden="true"
          style={{
            opacity: 0.05,
            background:
              "radial-gradient(circle at 50% 48%, #00635D, transparent 65%)",
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Top Header */}
        <div className="relative z-20 mx-auto max-w-6xl w-full text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            {headingPrefix}
            <span className="text-[#00635D]">{headingHighlight}</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#64748B]">
            {interactionCue}
          </p>
        </div>

        {/* 3D Coverflow Stage */}
        <div
          style={{ perspective: "1100px", transformStyle: "preserve-3d" }}
          className="relative z-20 flex-1 w-full max-w-6xl mx-auto flex items-center justify-center my-4"
        >
          {SECURITY_CARDS.map((card, idx) => {
            const copy = lang === "bn" ? card.bn : card.en;
            const isActive = idx === activeIdx;

            return (
              <div
                key={card.id}
                onMouseMove={(e) => handleCardMouseMove(idx, e)}
                onMouseLeave={(e) => handleCardMouseLeave(idx, e)}
                onClick={() => openDetail(idx)}
                role="button"
                tabIndex={isActive ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDetail(idx);
                  }
                }}
                aria-label={`${card.number} ${copy.title}`}
                style={{
                  borderColor: isActive ? "#00635D" : "#E2E8F0",
                  boxShadow: isActive
                    ? "0 20px 50px rgba(0, 99, 93, 0.16)"
                    : "0 14px 35px rgba(15, 23, 42, 0.08)",
                }}
                className={`security-3d-card absolute w-[290px] sm:w-[340px] rounded-2xl bg-white border p-5 sm:p-6 space-y-4 select-none will-change-transform transition-colors ${
                  isActive ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={card.badgeStyle}
                    className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-wider uppercase"
                  >
                    {copy.badge}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#64748B]">
                    {card.number} / 06
                  </span>
                </div>

                <CardVisual
                  imageUrl={card.imageUrl}
                  imageAlt={copy.imageAlt}
                  icon={card.icon}
                  accentHex={card.accentHex}
                />

                <div className="space-y-1.5">
                  <h3 className="text-lg font-extrabold tracking-tight text-[#0F172A]">
                    {copy.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#475569] line-clamp-3">
                    {copy.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 font-mono text-[10px] font-bold tracking-wider text-[#64748B]">
                  {copy.specs}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom 01 / 06 Pagination Bar */}
        <div className="relative z-20 mx-auto max-w-md w-full flex items-center justify-center gap-4">
          <span className="font-mono text-xs font-extrabold text-[#00635D]">
            {String(activeIdx + 1).padStart(2, "0")} / 06
          </span>
          <div className="flex items-center gap-2">
            {SECURITY_CARDS.map((card, idx) => (
              <span
                key={card.id}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIdx
                    ? "w-7 bg-[#00635D]"
                    : "w-2 bg-slate-200"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Slide-Over Frosted White Detail Drawer */}
        {activeDetailCard && activeDetailCopy && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeDetailCopy.title}
            className="fixed md:absolute inset-y-0 right-0 z-50 w-full md:w-[440px] lg:w-[480px] bg-white/95 backdrop-blur-xl border-l border-slate-200 shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-6 pt-14 md:pt-8">
              <div className="flex items-center justify-between gap-3">
                <span
                  style={activeDetailCard.badgeStyle}
                  className="inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-extrabold tracking-wider uppercase"
                >
                  {activeDetailCard.number} · {activeDetailCopy.badge}
                </span>
                <button
                  type="button"
                  onClick={closeDetail}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#475569] hover:text-[#0F172A] hover:bg-slate-100 transition"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{lang === "bn" ? "বন্ধ করুন" : "Close"}</span>
                </button>
              </div>

              <CardVisual
                imageUrl={activeDetailCard.imageUrl}
                imageAlt={activeDetailCopy.imageAlt}
                icon={activeDetailCard.icon}
                accentHex={activeDetailCard.accentHex}
              />

              <div className="space-y-3">
                <h3 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                  {activeDetailCopy.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {activeDetailCopy.description}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-[#00635D] uppercase tracking-wider">
                  {activeDetailCopy.detailHeading}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">
                  {activeDetailCopy.detailExtra}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-[11px] font-bold text-[#0F172A]">
                {activeDetailCopy.specs}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={closeDetail}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 transition"
              >
                {lang === "bn" ? "বন্ধ করুন" : "Close"}
              </button>
              <Link
                href={patientsHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00635D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004D48] shadow-[0_6px_20px_rgba(0,99,93,0.2)] transition"
              >
                <span>
                  {lang === "bn" ? "HealP পোর্টাল খুলুন" : "Open HealP Portal"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
