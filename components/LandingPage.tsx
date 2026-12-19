"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ShieldAlert,
  Stethoscope,
  Users,
} from "lucide-react";
import { KineticTitle } from "@/components/KineticTitle";
import { MagneticDockNavbar } from "@/components/MagneticDockNavbar";
import { ParallaxHeroText } from "@/components/ParallaxHeroText";
import { ProblemScrollCards } from "@/components/ProblemScrollCards";
import { HorizontalRevealSection } from "@/components/HorizontalRevealSection";
import { HowItWorksOrbit } from "@/components/HowItWorksOrbit";
import { ContinuityStringLine } from "@/components/ContinuityStringLine";
import { ScrollTagsSection } from "@/components/ScrollTagsSection";
import { SecurityCarousel3D } from "@/components/SecurityCarousel3D";
import { TRANSLATIONS, type Language } from "@/lib/i18n";

const LIGHT_CARD =
  "bg-white border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)]";

const ALLERGY_PILL = "bg-red-50 border border-red-200 text-[#E5484D]";

const SAVED_PILL =
  "bg-emerald-50 border border-emerald-200 text-emerald-700";

function renderHighlightedHeading(text: string, highlightWords: string[]) {
  for (const target of highlightWords) {
    const idx = text.indexOf(target);
    if (idx !== -1) {
      return (
        <>
          {text.slice(0, idx)}
          <span className="text-[#00635D]">{target}</span>
          {text.slice(idx + target.length)}
        </>
      );
    }
  }
  return text;
}

export function LandingPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [demoVisit, setDemoVisit] = useState<"visit1" | "visit2">("visit1");
  const [activeAudience, setActiveAudience] = useState<
    "patients" | "doctors" | "hospitals"
  >("patients");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const t = TRANSLATIONS[language];
  const l = t.landing;
  const patientsHref = language === "bn" ? "/patients?lang=bn" : "/patients";

  const selectedAudience =
    l.whoItsFor.tabs.find((tab) => tab.id === activeAudience) ??
    l.whoItsFor.tabs[0];

  return (
    <div
      id="top"
      className="relative min-h-screen flex flex-col bg-white text-[#0F172A]"
    >
      {/* 1. GSAP Magnetic Dock Navbar */}
      <MagneticDockNavbar lang={language} setLang={setLanguage} />

      <main className="relative z-10 flex-1 bg-transparent">
        {/* 2. Hero */}
        <section className="bg-transparent pt-28 pb-20 md:pt-32 md:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
              <div className="w-full flex flex-wrap items-center justify-center lg:justify-start gap-5 py-2">
                <KineticTitle align="responsive-left" inline />

                <Link
                  href={patientsHref}
                  className="inline-flex p-[3px] rounded-full bg-gradient-to-b from-slate-200 via-white to-slate-300/90 shadow-[0_12px_30px_rgba(15,23,42,0.14),0_2px_6px_rgba(15,23,42,0.08)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                >
                  <span className="relative overflow-hidden px-7 py-3 rounded-full bg-gradient-to-b from-slate-800/85 via-[#00635D]/90 to-[#042f2c]/95 backdrop-blur-xl text-white font-semibold tracking-tight border border-white/25 shadow-[inset_0_2px_4px_rgba(255,255,255,0.55),inset_0_-5px_10px_rgba(0,0,0,0.45)] flex items-center gap-2 text-sm sm:text-base">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-2 top-[2px] h-1/2 rounded-full bg-gradient-to-b from-white/40 via-white/10 to-transparent"
                    />
                    <span className="relative z-10">{l.heroCta}</span>
                    <ArrowRight className="relative z-10 h-4 w-4" />
                  </span>
                </Link>
              </div>

              <ParallaxHeroText lang={language} />
            </div>

            {/* Right Column: Clean Light Phone Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[330px]">
                {/* Synced Badge: docked cleanly above card on <md; floating above top-left corner on md+ */}
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#00635D] shadow-[0_8px_24px_rgba(15,23,42,0.08)] md:mb-0 md:absolute md:-top-5 md:left-4 md:z-20">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00635D]" />
                  <span>{l.phone.chipSynced}</span>
                </div>

                {/* Overlapping Chip Bottom-Right */}
                <div
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-[0_8px_24px_rgba(15,23,42,0.08)] absolute -right-6 bottom-16 z-20 ${ALLERGY_PILL}`}
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-[#E5484D]" />
                  <span>{l.phone.chipAllergy}</span>
                </div>

                {/* Phone Frame */}
                <div
                  className={`rounded-[2.25rem] p-4 space-y-3.5 ${LIGHT_CARD}`}
                >
                  <div className="mx-auto h-1.5 w-16 rounded-full bg-slate-200" />

                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#00635D]">
                        {l.phone.headerTitle}
                      </div>
                      <div className="text-sm font-extrabold text-[#0F172A]">
                        {l.phone.patientName}
                      </div>
                    </div>
                    <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#00635D]">
                      {l.phone.patientId}
                    </span>
                  </div>

                  {/* Allergy Banner */}
                  <div className={`rounded-xl p-3 space-y-0.5 ${ALLERGY_PILL}`}>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{l.phone.allergyBannerTitle}</span>
                    </div>
                    <p className="text-[11px] font-medium text-[#E5484D]/90">
                      {l.phone.allergyBannerDetail}
                    </p>
                  </div>

                  {/* Medicines & Labs */}
                  <div className="space-y-2">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        {l.phone.medsLabel}
                      </div>
                      <div className="text-xs font-bold text-[#0F172A] mt-0.5">
                        {l.phone.medsValue}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        {l.phone.labsLabel}
                      </div>
                      <div className="text-xs font-bold text-[#00635D] mt-0.5">
                        {l.phone.labsValue}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Problem Stacking Cards */}
        <ProblemScrollCards lang={language} />

        {/* 4. GSAP Horizontal Reveal Band */}
        <HorizontalRevealSection />

        {/* 5. How HealP Works (GSAP Orbit Gallery) */}
        <HowItWorksOrbit lang={language} />

        {/* 6. Interactive Demo */}
        <section className="bg-transparent py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
                  {renderHighlightedHeading(l.interactiveDemo.heading, [
                    "In Action",
                    "সরাসরি দেখুন",
                  ])}
                </h2>
                <p className="text-sm sm:text-base text-[#475569]">
                  {l.interactiveDemo.subheading}
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 self-start">
                <button
                  type="button"
                  onClick={() => setDemoVisit("visit1")}
                  className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition ${
                    demoVisit === "visit1"
                      ? "bg-[#00635D] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {l.interactiveDemo.visit1Tab}
                </button>
                <button
                  type="button"
                  onClick={() => setDemoVisit("visit2")}
                  className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition ${
                    demoVisit === "visit2"
                      ? "bg-[#00635D] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {l.interactiveDemo.visit2Tab}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Pane: Handwritten-style Prescription Card + Teal Scan Line */}
              <div
                className={`lg:col-span-6 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between ${LIGHT_CARD}`}
              >
                {/* Smooth Teal Scanning Line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 h-0.5 bg-[#00635D] shadow-[0_0_12px_2px_rgba(0,99,93,0.4)] animate-healp-scan z-10"
                />

                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#00635D]">
                        {l.interactiveDemo.rxTitle}
                      </div>
                      <div className="text-sm font-bold text-[#0F172A]">
                        {l.interactiveDemo.rxHospital}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#64748B]">
                      {l.interactiveDemo.rxDate}
                    </span>
                  </div>

                  <div className="space-y-3 py-2 font-mono text-sm text-[#475569] italic">
                    {l.interactiveDemo.rxLines.map((line) => (
                      <div
                        key={line}
                        className="border-b border-dashed border-slate-200 pb-2"
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-2 text-xs font-semibold text-[#00635D]">
                  <span className="h-2 w-2 rounded-full bg-[#00635D]" />
                  <span>{l.interactiveDemo.rxScanning}</span>
                </div>
              </div>

              {/* Right Pane: Structured Data / Visit 2 Briefing */}
              <div
                className={`lg:col-span-6 rounded-2xl p-6 flex flex-col justify-between space-y-5 ${LIGHT_CARD}`}
              >
                {demoVisit === "visit1" ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${SAVED_PILL}`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {l.interactiveDemo.visit1Badge}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-[#0F172A]">
                        HealP ID: patient_id
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div
                        className={`rounded-xl px-4 py-3 text-sm font-bold flex items-center gap-2 ${ALLERGY_PILL}`}
                      >
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span>{l.interactiveDemo.visit1Allergy}</span>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#475569]">
                        {l.interactiveDemo.visit1Lab}
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#475569]">
                        {l.interactiveDemo.visit1Med}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-[#00635D]">
                        {l.interactiveDemo.visit2Badge}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-[#0F172A]">
                        HealP ID: patient_id
                      </span>
                    </div>

                    <div className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                      {l.interactiveDemo.visit2BriefingTitle}
                    </div>

                    <div
                      className={`rounded-xl px-4 py-3 text-sm font-bold flex items-center gap-2 ${ALLERGY_PILL}`}
                    >
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{l.interactiveDemo.visit2ClashAlert}</span>
                    </div>

                    <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-sm font-semibold text-[#00635D]">
                      {l.interactiveDemo.visit2DuplicateNote}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#475569]">
                      {l.interactiveDemo.visit2MedsNote}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Hospital Continuity String Line + GSAP Scroll Tags */}
        <section className="bg-transparent pt-20 pb-6">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
                {renderHighlightedHeading(l.hospitalFlow.heading, [
                  "Continuity",
                  "নিরবচ্ছিন্ন প্রবাহ",
                ])}
              </h2>
              <p className="text-sm sm:text-base text-[#475569]">
                {l.hospitalFlow.subheading}
              </p>
            </div>
          </div>
        </section>

        <ContinuityStringLine lang={language} />

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <ScrollTagsSection language={language} />
        </div>

        {/* 8. Who It's For */}
        <section className="bg-transparent py-20 md:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8 text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
              {renderHighlightedHeading(l.whoItsFor.heading, [
                "Built For",
                "HealP",
              ])}
            </h2>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              {l.whoItsFor.tabs.map((tab) => {
                const TabIcon =
                  tab.id === "patients"
                    ? Users
                    : tab.id === "doctors"
                    ? Stethoscope
                    : Building2;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveAudience(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition ${
                      activeAudience === tab.id
                        ? "bg-[#00635D] text-white shadow-sm"
                        : "text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <TabIcon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className={`rounded-2xl p-8 space-y-2 text-left sm:text-center ${LIGHT_CARD}`}
            >
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                {selectedAudience.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#475569] max-w-2xl mx-auto leading-relaxed">
                {selectedAudience.benefit}
              </p>
            </div>
          </div>
        </section>

        {/* 9. Security & Patient Control (GSAP 3D Coverflow) */}
        <SecurityCarousel3D lang={language} />

        {/* 10. FAQ */}
        <section id="faq" className="bg-transparent py-20 md:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-center">
              {renderHighlightedHeading(l.faq.heading, [
                "Questions",
                "জিজ্ঞাসা",
              ])}
            </h2>

            <div className="space-y-3">
              {l.faq.items.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.question}
                    className={`rounded-2xl overflow-hidden ${LIGHT_CARD}`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#0F172A] hover:bg-slate-50 transition"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#00635D] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[#475569]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. Final CTA */}
        <section className="bg-white py-20 md:py-24 text-[#0F172A]">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
              {renderHighlightedHeading(l.finalCta.headline, [
                "paper-free",
                "কাগজবিহীন",
              ])}
            </h2>
            <div>
              <Link
                href={patientsHref}
                className="inline-flex p-[3px] rounded-full bg-gradient-to-b from-slate-200 via-white to-slate-300/90 shadow-[0_12px_30px_rgba(15,23,42,0.14),0_2px_6px_rgba(15,23,42,0.08)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                <span className="relative overflow-hidden px-8 py-3.5 rounded-full bg-gradient-to-b from-slate-800/85 via-[#00635D]/90 to-[#042f2c]/95 backdrop-blur-xl text-white font-semibold tracking-tight border border-white/25 shadow-[inset_0_2px_4px_rgba(255,255,255,0.55),inset_0_-5px_10px_rgba(0,0,0,0.45)] flex items-center gap-2 text-sm sm:text-base">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-[2px] h-1/2 rounded-full bg-gradient-to-b from-white/40 via-white/10 to-transparent"
                  />
                  <span className="relative z-10">{l.finalCta.button}</span>
                  <ArrowRight className="relative z-10 h-4 w-4" />
                </span>
              </Link>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#64748B]">
              {l.finalCta.reassurance}
            </p>
          </div>
        </section>
      </main>

      {/* Full Footer */}
      <footer className="relative z-10 bg-white border-t border-slate-200 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00635D] text-white font-extrabold text-xs">
                  H+
                </div>
                <span className="text-base font-extrabold text-[#0F172A]">
                  HealP · Health Pillar
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#64748B]">
                {l.footer.privacyNote}
              </p>
              <a
                href={`mailto:${l.footer.supportEmail}`}
                className="inline-block text-xs font-bold text-[#00635D] hover:underline"
              >
                {l.footer.supportEmail}
              </a>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                {l.footer.productTitle}
              </h3>
              <ul className="space-y-2 text-xs font-medium text-[#64748B]">
                <li>
                  <a
                    href="#how-it-works"
                    className="hover:text-[#00635D] hover:underline"
                  >
                    {l.footer.productLinks[0]}
                  </a>
                </li>
                <li>
                  <a
                    href="#security"
                    className="hover:text-[#00635D] hover:underline"
                  >
                    {l.footer.productLinks[1]}
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="hover:text-[#00635D] hover:underline"
                  >
                    {l.footer.productLinks[2]}
                  </a>
                </li>
                <li>
                  <Link
                    href={patientsHref}
                    className="text-[#00635D] font-semibold hover:underline"
                  >
                    {l.footer.productLinks[3]}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                {l.footer.companyTitle}
              </h3>
              <ul className="space-y-2 text-xs font-medium text-[#64748B]">
                {l.footer.companyLinks.map((item) => (
                  <li key={item}>
                    <a
                      href="#how-it-works"
                      className="hover:text-[#00635D] hover:underline"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                {l.footer.legalTitle}
              </h3>
              <ul className="space-y-2 text-xs font-medium text-[#64748B]">
                {l.footer.legalLinks.map((item) => (
                  <li key={item}>
                    <a
                      href="#security"
                      className="hover:text-[#00635D] hover:underline"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-medium text-[#64748B]">
            <span>{l.footer.copyright}</span>
            <span>{l.footer.supportEmail}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
