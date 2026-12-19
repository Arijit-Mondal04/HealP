"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import {
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  FileText,
  FlaskConical,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import type { Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

interface ContinuityStringLineProps {
  lang: Language;
}

interface ContinuityNodeData {
  id: string;
  step: string;
  x: number;
  y: number;
  isAllergy?: boolean;
  icon:
    | "clinic"
    | "scan"
    | "allergy"
    | "lab"
    | "id"
    | "hospital"
    | "briefing"
    | "clash"
    | "norepeat"
    | "followup";
  en: {
    title: string;
    subtitle: string;
  };
  bn: {
    title: string;
    subtitle: string;
  };
}

const CONTINUITY_NODES: readonly ContinuityNodeData[] = [
  {
    id: "primary-clinic",
    step: "01",
    x: 50,
    y: 20,
    icon: "clinic",
    en: { title: "Primary Clinic", subtitle: "First OPD Visit" },
    bn: { title: "প্রাথমিক ক্লিনিক", subtitle: "প্রথম OPD ভিজিট" },
  },
  {
    id: "rx-scan",
    step: "02",
    x: 68,
    y: 25,
    icon: "scan",
    en: { title: "Rx Photo Scan", subtitle: "Digitized Notes" },
    bn: { title: "প্রেসক্রিপশন স্ক্যান", subtitle: "ডিজিটাল নোট" },
  },
  {
    id: "allergy-flagged",
    step: "03",
    x: 80,
    y: 36,
    isAllergy: true,
    icon: "allergy",
    en: { title: "Allergy Flagged", subtitle: "Safety Alert" },
    bn: { title: "অ্যালার্জি চিহ্নিত", subtitle: "সুরক্ষা সতর্কতা" },
  },
  {
    id: "diagnostic-lab",
    step: "04",
    x: 82,
    y: 54,
    icon: "lab",
    en: { title: "Diagnostic Lab", subtitle: "Reports Linked" },
    bn: { title: "ডায়াগনস্টিক ল্যাব", subtitle: "রিপোর্ট সংযুক্ত" },
  },
  {
    id: "patient-id",
    step: "05",
    x: 74,
    y: 73,
    icon: "id",
    en: { title: "Patient HealP ID", subtitle: "Private Memory" },
    bn: { title: "রোগীর HealP ID", subtitle: "প্রাইভেট মেমোরি" },
  },
  {
    id: "referral-hospital",
    step: "06",
    x: 56,
    y: 82,
    icon: "hospital",
    en: { title: "Referral Hospital", subtitle: "New Specialist" },
    bn: { title: "রেফারেল হাসপাতাল", subtitle: "নতুন বিশেষজ্ঞ" },
  },
  {
    id: "thirty-sec-briefing",
    step: "07",
    x: 38,
    y: 82,
    icon: "briefing",
    en: { title: "30-Sec Briefing", subtitle: "Instant Context" },
    bn: { title: "৩০-সেকেন্ড ব্রিফিং", subtitle: "তাৎক্ষণিক সারাংশ" },
  },
  {
    id: "clash-check",
    step: "08",
    x: 20,
    y: 64,
    icon: "clash",
    en: { title: "Clash Check", subtitle: "Safe Prescribing" },
    bn: { title: "সংঘাত যাচাই", subtitle: "নিরাপদ প্রেসক্রিপশন" },
  },
  {
    id: "no-repeat-tests",
    step: "09",
    x: 16,
    y: 44,
    icon: "norepeat",
    en: { title: "No Repeat Tests", subtitle: "Prior Labs Found" },
    bn: { title: "পুনরাবৃত্ত টেস্ট নয়", subtitle: "আগের রিপোর্ট প্রস্তুত" },
  },
  {
    id: "followup-care",
    step: "10",
    x: 28,
    y: 30,
    icon: "followup",
    en: { title: "Follow-Up Care", subtitle: "Always Synced" },
    bn: { title: "পরবর্তী চিকিৎসা", subtitle: "সবসময় সিঙ্কড" },
  },
] as const;

function buildClosedLoopPath(nodes: readonly ContinuityNodeData[]): string {
  const pts = nodes.map((n) => ({ x: n.x * 16, y: n.y * 9 }));
  const count = pts.length;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < count; i++) {
    const p0 = pts[(i - 1 + count) % count];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % count];
    const p3 = pts[(i + 2) % count];

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

const LOOP_PATH_D = buildClosedLoopPath(CONTINUITY_NODES);

function renderNodeIcon(icon: ContinuityNodeData["icon"], isAllergy?: boolean) {
  const cls = `h-4 w-4 ${isAllergy ? "text-[#E5484D]" : "text-[#00635D]"}`;
  switch (icon) {
    case "clinic":
      return <Stethoscope className={cls} />;
    case "scan":
      return <Camera className={cls} />;
    case "allergy":
      return <ShieldAlert className={cls} />;
    case "lab":
      return <FlaskConical className={cls} />;
    case "id":
      return <CreditCard className={cls} />;
    case "hospital":
      return <Building2 className={cls} />;
    case "briefing":
      return <FileText className={cls} />;
    case "clash":
      return <ShieldCheck className={cls} />;
    case "norepeat":
      return <CheckCircle2 className={cls} />;
    case "followup":
      return <RefreshCw className={cls} />;
  }
}

export function ContinuityStringLine({ lang }: ContinuityStringLineProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useLenis(() => {
    ScrollTrigger.update();
  });

  const { contextSafe } = useGSAP(
    () => {
      const pinSection = pinSectionRef.current;
      const pathEl = pathRef.current;
      const dotEl = dotRef.current;
      if (!pinSection) return;

      let active = true;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        if (!pathEl || !dotEl) return;

        const nodeCards = gsap.utils.toArray<HTMLElement>(
          ".node-tilt-inner",
          pinSection
        );
        const totalLen = pathEl.getTotalLength();
        if (!totalLen || nodeCards.length === 0) return;

        gsap.set(pathEl, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen,
        });

        const samples = 480;
        const sampledPoints: Array<{ p: number; x: number; y: number }> = [];
        for (let s = 0; s <= samples; s++) {
          const p = s / samples;
          const pt = pathEl.getPointAtLength(p * totalLen);
          sampledPoints.push({ p, x: pt.x, y: pt.y });
        }

        const nodeThresholds = CONTINUITY_NODES.map((node, idx) => {
          if (idx === 0) return 0;
          const targetX = node.x * 16;
          const targetY = node.y * 9;
          let bestP = idx / CONTINUITY_NODES.length;
          let bestDist = Infinity;
          for (const sp of sampledPoints) {
            if (idx < 5 && sp.p > 0.75) continue;
            const dist = Math.hypot(sp.x - targetX, sp.y - targetY);
            if (dist < bestDist) {
              bestDist = dist;
              bestP = sp.p;
            }
          }
          return bestP;
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinSection,
            start: "top top",
            end: "+=2600",
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const pct = Math.round(self.progress * 100);
              if (readoutRef.current) {
                readoutRef.current.textContent = `PATH PROGRESS: ${pct}%`;
              }

              nodeCards.forEach((cardEl, idx) => {
                const threshold = nodeThresholds[idx] ?? 0;
                const isReached = self.progress >= threshold - 0.02;
                const isNear = Math.abs(self.progress - threshold) < 0.055;
                const isAllergy = CONTINUITY_NODES[idx]?.isAllergy;

                gsap.to(cardEl, {
                  scale: isNear ? 1.08 : 1,
                  backgroundColor: isReached
                    ? isAllergy
                      ? "#FEF2F2"
                      : "#ECFDF8"
                    : "#FFFFFF",
                  borderColor: isReached
                    ? isAllergy
                      ? "#FCA5A5"
                      : "#5EEAD4"
                    : "#E2E8F0",
                  duration: 0.25,
                  overwrite: "auto",
                });
              });
            },
          },
        });

        tl.to(
          pathEl,
          {
            strokeDashoffset: 0,
            duration: 1,
            ease: "none",
          },
          0
        ).to(
          dotEl,
          {
            motionPath: {
              path: pathEl,
              align: pathEl,
              alignOrigin: [0.5, 0.5],
            },
            duration: 1,
            ease: "none",
          },
          0
        );
      });

      mm.add("(max-width: 767px)", () => {
        gsap.from(".mobile-string-node", {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".mobile-string-list",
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
    { scope: wrapperRef, dependencies: [lang], revertOnUpdate: true }
  );

  const handleCardMouseMove = contextSafe(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;

      gsap.to(target, {
        rotateY: relX * 14,
        rotateX: -relY * 14,
        transformPerspective: 600,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  );

  const handleCardMouseLeave = contextSafe(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.currentTarget;
      gsap.to(target, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  );

  return (
    <div ref={wrapperRef} className="relative z-10 bg-white text-[#0F172A]">
      <section
        ref={pinSectionRef}
        className="relative bg-white text-[#0F172A] overflow-hidden py-8 md:py-0"
      >
        {/* Desktop 10-Node String Line Canvas */}
        <div className="hidden md:flex md:min-h-screen w-full flex-col items-center justify-center pt-20 pb-8 px-4 sm:px-6 lg:px-8">
          <div className="relative w-[min(100%,calc((100vh-140px)*16/9))] max-w-[1152px] aspect-[16/9] mx-auto select-none">
            {/* Top Progress Readout */}
            <div className="absolute top-3 right-3 z-30">
              <span
                ref={readoutRef}
                className="inline-flex items-center rounded-full bg-white border border-slate-200 px-3.5 py-1.5 font-mono text-[11px] font-extrabold tracking-wider text-[#00635D] shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
              >
                PATH PROGRESS: 0%
              </span>
            </div>

            {/* Center Watermark Typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-center"
            >
              <span className="text-4xl lg:text-6xl font-black tracking-[0.16em] uppercase text-slate-900/[0.06] leading-tight max-w-xl">
                {lang === "bn"
                  ? "নিরবচ্ছিন্ন চিকিৎসা চক্র"
                  : "CONTINUOUS CARE LOOP"}
              </span>
            </div>

            {/* Teal SVG Loop Path */}
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full z-10 overflow-visible"
            >
              <path
                d={LOOP_PATH_D}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="2"
                strokeDasharray="6 8"
              />
              <path
                id="network-path"
                ref={pathRef}
                d={LOOP_PATH_D}
                fill="none"
                stroke="#00635D"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            {/* Travelling Teal Dot with Soft Mint Halo */}
            <div
              ref={dotRef}
              aria-hidden="true"
              className="moving-dot pointer-events-none absolute top-0 left-0 z-30 h-5 w-5 rounded-full bg-[#00635D] border-4 border-[#5EEAD4]/60 shadow-[0_0_20px_rgba(0,99,93,0.4)]"
            />

            {/* 10 Node Pills */}
            {CONTINUITY_NODES.map((node) => {
              const copy = lang === "bn" ? node.bn : node.en;
              return (
                <div
                  key={node.id}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <div
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                    className="node-tilt-inner cursor-default rounded-full bg-white border border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.07)] px-3.5 py-2 flex items-center gap-2.5 whitespace-nowrap will-change-transform"
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                        node.isAllergy
                          ? "bg-[#FEF2F2] border-red-200"
                          : "bg-teal-50/70 border-teal-200"
                      }`}
                    >
                      {renderNodeIcon(node.icon, node.isAllergy)}
                    </span>
                    <div className="text-left leading-tight pr-1">
                      <div className="text-xs font-extrabold text-[#0F172A]">
                        {copy.title}
                      </div>
                      <div
                        className={`text-[10px] font-semibold ${
                          node.isAllergy ? "text-[#E5484D]" : "text-[#64748B]"
                        }`}
                      >
                        {copy.subtitle}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Vertical Connected Timeline */}
        <div className="mobile-string-list md:hidden mx-auto max-w-xl px-4 sm:px-6 space-y-3">
          <div className="relative pl-6 border-l-2 border-[#00635D]/30 space-y-3">
            {CONTINUITY_NODES.map((node) => {
              const copy = lang === "bn" ? node.bn : node.en;
              return (
                <div
                  key={node.id}
                  className={`mobile-string-node relative rounded-2xl border p-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] flex items-center gap-3 ${
                    node.isAllergy
                      ? "bg-[#FEF2F2] border-red-200"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[31px] top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white ${
                      node.isAllergy ? "bg-[#E5484D]" : "bg-[#00635D]"
                    }`}
                  />
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      node.isAllergy
                        ? "bg-white border-red-200"
                        : "bg-teal-50 border-teal-200"
                    }`}
                  >
                    {renderNodeIcon(node.icon, node.isAllergy)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0F172A]">
                        {copy.title}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[#64748B]">
                        {node.step}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-medium ${
                        node.isAllergy ? "text-[#E5484D]" : "text-[#475569]"
                      }`}
                    >
                      {copy.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
