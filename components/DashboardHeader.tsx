"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FilePlus2,
  History,
  LogOut,
  Menu,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import type { Language } from "@/lib/i18n";
import type { DashboardRole, DoctorSession } from "@/lib/doctor-session";

export type PatientTab = "timeline" | "upload" | "id_privacy";
export type DoctorTab = "briefing" | "log_visit" | "history";
export type DashboardTab = PatientTab | DoctorTab;

interface DashboardHeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  role: DashboardRole;
  isEmergencyMode?: boolean;
  doctorSession: DoctorSession | null;
  patientId: string;
  patientName: string;
  patientAgeGender?: string;
  copiedId: boolean;
  onCopyId: () => void;
  consentGranted: boolean;
  onConsentToggle: () => void;
  consentFullText: string;
  hasHealthMemoryReady: boolean;
  hasClinicalAssistantReady: boolean;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onQuickFillDemo: () => void;
  onDoctorSignOut: () => void;
  onPatientSignOut: () => void;
}

const HEADER_COPY: Record<
  Language,
  {
    home: string;
    patientSessionBadge: string;
    doctorSessionPrefix: string;
    emergencySessionPrefix: string;
    healthMemoryLabel: string;
    clinicalAssistantLabel: string;
    statusReady: string;
    statusPending: string;
    quickFillSample: string;
    signOut: string;
    doctorPortalGateway: string;
    endConsultationSignOut: string;
    copy: string;
    copied: string;
    copyFullId: string;
    consentConfirmed: string;
    consentPending: string;
    doctorContextFallback: string;
    switchPatient: string;
    patientSteps: {
      timeline: string;
      upload: string;
      id_privacy: string;
    };
    doctorSteps: {
      briefing: string;
      log_visit: string;
      history: string;
    };
    patientMobile: {
      timeline: string;
      upload: string;
      id_privacy: string;
    };
    doctorMobile: {
      briefing: string;
      log_visit: string;
      history: string;
    };
    menuLabel: string;
    patientDetailsTitle: string;
    close: string;
  }
> = {
  en: {
    home: "Home",
    patientSessionBadge: "Patient Session",
    doctorSessionPrefix: "Doctor Session",
    emergencySessionPrefix: "Emergency ER",
    healthMemoryLabel: "Health memory",
    clinicalAssistantLabel: "Clinical assistant",
    statusReady: "Ready",
    statusPending: "Pending",
    quickFillSample: "Quick-fill sample visit",
    signOut: "Sign out",
    doctorPortalGateway: "Doctor Portal →",
    endConsultationSignOut: "End consultation & sign out",
    copy: "Copy",
    copied: "Copied",
    copyFullId: "Copy HealP ID",
    consentConfirmed: "Consent confirmed",
    consentPending: "Confirm consent",
    doctorContextFallback: "Doctor View",
    switchPatient: "Switch patient",
    patientSteps: {
      timeline: "My Health Timeline",
      upload: "Upload Paper Slip",
      id_privacy: "My ID & Privacy",
    },
    doctorSteps: {
      briefing: "30-Sec Briefing",
      log_visit: "Log Clinical Visit",
      history: "Full History",
    },
    patientMobile: {
      timeline: "Timeline",
      upload: "Upload",
      id_privacy: "ID & Privacy",
    },
    doctorMobile: {
      briefing: "Briefing",
      log_visit: "Log Visit",
      history: "History",
    },
    menuLabel: "Open navigation menu",
    patientDetailsTitle: "Patient Record Details",
    close: "Close",
  },
  bn: {
    home: "হোম",
    patientSessionBadge: "রোগীর সেশন",
    doctorSessionPrefix: "ডাক্তার সেশন",
    emergencySessionPrefix: "জরুরি ER",
    healthMemoryLabel: "হেলথ মেমোরি",
    clinicalAssistantLabel: "ক্লিনিক্যাল সহায়ক",
    statusReady: "প্রস্তুত",
    statusPending: "অপেক্ষমান",
    quickFillSample: "নমুনা ভিজিট পূরণ",
    signOut: "লগ আউট",
    doctorPortalGateway: "ডাক্তার পোর্টাল →",
    endConsultationSignOut: "পরামর্শ শেষ করুন ও লগ আউট",
    copy: "কপি",
    copied: "কপি হয়েছে",
    copyFullId: "HealP ID কপি করুন",
    consentConfirmed: "সম্মতি নিশ্চিত",
    consentPending: "সম্মতি দিন",
    doctorContextFallback: "ডাক্তার ভিউ",
    switchPatient: "রোগী পরিবর্তন",
    patientSteps: {
      timeline: "আমার স্বাস্থ্য রেকর্ড",
      upload: "প্রেসক্রিপশন আপলোড",
      id_privacy: "আমার ID ও গোপনীয়তা",
    },
    doctorSteps: {
      briefing: "৩০-সেকেন্ড ব্রিফিং",
      log_visit: "ভিজিট লিপিবদ্ধ করুন",
      history: "সম্পূর্ণ ইতিহাস",
    },
    patientMobile: {
      timeline: "রেকর্ড",
      upload: "আপলোড",
      id_privacy: "গোপনীয়তা",
    },
    doctorMobile: {
      briefing: "ব্রিফিং",
      log_visit: "ভিজিট",
      history: "ইতিহাস",
    },
    menuLabel: "মেনু খুলুন",
    patientDetailsTitle: "রোগীর প্রোফাইল তথ্য",
    close: "বন্ধ করুন",
  },
};

const GLASS_SECONDARY =
  "bg-white/55 backdrop-blur-md border border-slate-900/10 text-[#0F172A] shadow-xs transition-all duration-150 hover:bg-[#ECFDF8]/80 hover:border-[#00635D]/30 hover:text-[#00635D] hover:-translate-y-[1px] active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2";

function getInitials(name: string): string {
  const cleanName = name.replace(/\(.*?\)/g, "").trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function DashboardHeader({
  language,
  onLanguageChange,
  role,
  isEmergencyMode = false,
  doctorSession,
  patientId,
  patientName,
  patientAgeGender,
  copiedId,
  onCopyId,
  consentGranted,
  onConsentToggle,
  consentFullText,
  hasHealthMemoryReady,
  hasClinicalAssistantReady,
  activeTab,
  onSelectTab,
  onQuickFillDemo,
  onDoctorSignOut,
  onPatientSignOut,
}: DashboardHeaderProps) {
  const copy = HEADER_COPY[language];
  const [isScrolled, setIsScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);

  const patientsHref = language === "bn" ? "/patients?lang=bn" : "/patients";
  const doctorGatewayHref = language === "bn" ? "/doctor?lang=bn" : "/doctor";
  const switchPatientHref = role === "doctor" ? doctorGatewayHref : patientsHref;
  const homeHref = role === "doctor" ? "/doctor" : "/";

  const readOnlyRoleLabel =
    role === "doctor"
      ? `${
          isEmergencyMode ? copy.emergencySessionPrefix : copy.doctorSessionPrefix
        } · ${doctorSession?.name || copy.doctorContextFallback}`
      : copy.patientSessionBadge;

  const bothReady = hasHealthMemoryReady && hasClinicalAssistantReady;
  const initials = getInitials(patientName);

  const stepItems: Array<{
    id: DashboardTab;
    num: string;
    label: string;
    mobileLabel: string;
    icon: typeof History;
  }> =
    role === "doctor"
      ? [
          {
            id: "briefing",
            num: "1",
            label: copy.doctorSteps.briefing,
            mobileLabel: copy.doctorMobile.briefing,
            icon: Stethoscope,
          },
          {
            id: "log_visit",
            num: "2",
            label: copy.doctorSteps.log_visit,
            mobileLabel: copy.doctorMobile.log_visit,
            icon: FilePlus2,
          },
          {
            id: "history",
            num: "3",
            label: copy.doctorSteps.history,
            mobileLabel: copy.doctorMobile.history,
            icon: History,
          },
        ]
      : [
          {
            id: "timeline",
            num: "1",
            label: copy.patientSteps.timeline,
            mobileLabel: copy.patientMobile.timeline,
            icon: History,
          },
          {
            id: "upload",
            num: "2",
            label: copy.patientSteps.upload,
            mobileLabel: copy.patientMobile.upload,
            icon: FilePlus2,
          },
          {
            id: "id_privacy",
            num: "3",
            label: copy.patientSteps.id_privacy,
            mobileLabel: copy.patientMobile.id_privacy,
            icon: ShieldCheck,
          },
        ];

  const doctorContextText = doctorSession
    ? `${doctorSession.name} · ${doctorSession.clinic}`
    : copy.doctorContextFallback;

  return (
    <>
      {/* TIER 1 — Sticky Glass Navbar */}
      <header
        className={`sticky top-0 z-50 h-14 md:h-16 transition-all duration-200 ${
          isScrolled
            ? "bg-white/85 backdrop-blur-[20px] border-b border-slate-900/10 shadow-[0_8px_28px_rgba(15,23,42,0.08)]"
            : "bg-white/70 backdrop-blur-[18px] border-b border-white/60 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
        }`}
      >
        <div className="mx-auto max-w-6xl h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Left: Logo + Wordmark + Hairline Divider + Home */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              href={patientsHref}
              className="flex items-center gap-2 shrink-0 focus:outline-none focus:ring-2 focus:ring-[#00635D] rounded-lg"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00635D] text-white font-bold text-xs shadow-xs">
                H+
              </span>
              <span className="text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
                HealP
              </span>
            </Link>

            <span
              aria-hidden="true"
              className="hidden md:block h-5 w-px bg-slate-200"
            />

            <Link
              href="/"
              className={`hidden md:inline-flex items-center rounded-lg px-2 py-1 text-xs font-medium text-[#475569] hover:text-[#00635D] transition whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                language === "bn" ? "font-semibold" : ""
              }`}
            >
              {copy.home}
            </Link>
          </div>

          {/* Center (Desktop): Read-Only Session Badge */}
          <div className="hidden md:flex items-center justify-center min-w-0">
            {role === "doctor" ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  isEmergencyMode
                    ? "border-[#E5484D]/40 bg-red-50 text-[#E5484D]"
                    : "border-[#00635D]/25 bg-[#ECFDF8] text-[#00635D]"
                }`}
              >
                {isEmergencyMode ? (
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Stethoscope className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="max-w-[240px] truncate">
                  {readOnlyRoleLabel}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                <User className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
                <span>{readOnlyRoleLabel}</span>
              </span>
            )}
          </div>

          {/* Right: EN | বাংলা Glass Toggle + Profile & Tools / Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center gap-0.5 rounded-full bg-white/55 backdrop-blur-md border border-slate-900/10 p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={() => onLanguageChange("en")}
                className={`min-h-[32px] md:min-h-[30px] rounded-full px-2.5 sm:px-3 py-1 text-xs font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                  language === "en"
                    ? "bg-[#0F172A] text-white"
                    : "text-[#0F172A] hover:text-[#00635D]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange("bn")}
                className={`min-h-[32px] md:min-h-[30px] rounded-full px-2.5 sm:px-3 py-1 text-xs font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                  language === "bn"
                    ? "bg-[#0F172A] text-white"
                    : "text-[#0F172A] hover:text-[#00635D]"
                }`}
              >
                বাংলা
              </button>
            </div>

            {/* Desktop Profile & Tools Circular Glass Button (36px) */}
            <div ref={dropdownRef} className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Profile and tools"
                onClick={() => setProfileOpen((prev) => !prev)}
                className={`relative h-9 w-9 rounded-full flex items-center justify-center ${GLASS_SECONDARY}`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span
                  aria-hidden="true"
                  className={`absolute top-1 right-1 h-1.5 w-1.5 rounded-full ${
                    bothReady ? "bg-emerald-500" : "bg-[#E5484D]"
                  }`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg space-y-3"
                >
                  {role === "doctor" && doctorSession && (
                    <div className="rounded-xl bg-[#ECFDF8] px-3 py-2 text-xs">
                      <div className="font-bold text-[#00635D] truncate">
                        {doctorSession.name}
                      </div>
                      <div className="text-[#475569] truncate">
                        {doctorSession.clinic}
                      </div>
                    </div>
                  )}

                  {/* System Status */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            hasHealthMemoryReady
                              ? "bg-emerald-500"
                              : "bg-[#E5484D]"
                          }`}
                        />
                        {copy.healthMemoryLabel}
                      </span>
                      <span className="font-semibold text-[#0F172A]">
                        {hasHealthMemoryReady
                          ? copy.statusReady
                          : copy.statusPending}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            hasClinicalAssistantReady
                              ? "bg-emerald-500"
                              : "bg-[#E5484D]"
                          }`}
                        />
                        {copy.clinicalAssistantLabel}
                      </span>
                      <span className="font-semibold text-[#0F172A]">
                        {hasClinicalAssistantReady
                          ? copy.statusReady
                          : copy.statusPending}
                      </span>
                    </div>
                  </div>

                  {/* Demo Tools (hidden in Emergency Break-Glass ER Mode) */}
                  {!isEmergencyMode && (
                    <div className="pt-2.5 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          onQuickFillDemo();
                          setProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#00635D] hover:bg-[#ECFDF8] transition"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>{copy.quickFillSample}</span>
                      </button>
                    </div>
                  )}

                  {/* Footer Sign Out / Gateway Link */}
                  <div className="pt-2.5 border-t border-slate-200 space-y-1">
                    {role === "doctor" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onDoctorSignOut();
                        }}
                        className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#0F172A] hover:bg-red-50 hover:text-[#E5484D] transition"
                      >
                        <LogOut className="h-3.5 w-3.5 shrink-0" />
                        <span>{copy.endConsultationSignOut}</span>
                      </button>
                    ) : (
                      <>
                        <Link
                          href={doctorGatewayHref}
                          onClick={() => setProfileOpen(false)}
                          className="w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#00635D] hover:bg-[#ECFDF8] transition"
                        >
                          <span>{copy.doctorPortalGateway}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onPatientSignOut();
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition"
                        >
                          <LogOut className="h-3.5 w-3.5 shrink-0 text-[#475569]" />
                          <span>{copy.signOut}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile 44px Menu Button */}
            <button
              type="button"
              aria-label={copy.menuLabel}
              onClick={() => setMobileMenuOpen(true)}
              className={`md:hidden h-11 w-11 rounded-full flex items-center justify-center ${GLASS_SECONDARY}`}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* TIER 2 & TIER 3 Container */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* TIER 2 — Desktop Patient Context Bar */}
        <div className="hidden md:flex items-center justify-between gap-4 h-14 mt-4 bg-white/65 backdrop-blur-md border border-slate-900/10 rounded-2xl px-4 shadow-xs">
          {/* Left: Initials Avatar + Name + HealP ID + Copy */}
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ECFDF8] border border-teal-200 text-xs font-bold text-[#00635D]">
              {initials}
            </span>

            <div className="min-w-0 flex items-center gap-2">
              <span className="text-sm font-bold text-[#0F172A] truncate max-w-[190px]">
                {patientName}
              </span>
              {patientAgeGender && (
                <span className="text-xs font-medium text-[#64748B] whitespace-nowrap">
                  ({patientAgeGender})
                </span>
              )}
            </div>

            <code className="rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
              {patientId}
            </code>

            <button
              type="button"
              onClick={onCopyId}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                copiedId
                  ? "bg-[#ECFDF8] border border-[#5EEAD4] text-[#00635D]"
                  : GLASS_SECONDARY
              }`}
            >
              {copiedId ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#00635D]" />
                  <span>{copy.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copy.copy}</span>
                </>
              )}
            </button>
          </div>

          {/* Middle-Left: Doctor Context Indicator (Doctor View) OR Soft-Green Consent Chip (Patient View) */}
          {role === "doctor" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-[#ECFDF8] px-3 py-1 text-xs font-semibold text-[#00635D] whitespace-nowrap">
              <Stethoscope className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[220px] truncate">{doctorContextText}</span>
            </span>
          ) : (
            <div className="relative group shrink-0">
              <button
                type="button"
                onClick={onConsentToggle}
                aria-describedby="consent-chip-tooltip"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                  consentGranted
                    ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                    : "bg-white/75 border-slate-300 text-[#0F172A] hover:border-[#00635D]"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {consentGranted ? copy.consentConfirmed : copy.consentPending}
                </span>
              </button>

              <div
                id="consent-chip-tooltip"
                role="tooltip"
                className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-9 z-40 w-72 rounded-xl bg-[#0F172A] p-3 text-xs font-medium text-white shadow-lg leading-relaxed"
              >
                {consentFullText}
              </div>
            </div>
          )}

          {/* Right: Glass Switch Patient Button */}
          {role === "doctor" ? (
            <Link
              href={switchPatientHref}
              className={`shrink-0 inline-flex items-center rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${GLASS_SECONDARY}`}
            >
              {copy.switchPatient}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onPatientSignOut}
              className={`shrink-0 inline-flex items-center rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${GLASS_SECONDARY}`}
            >
              {copy.switchPatient}
            </button>
          )}
        </div>

        {/* TIER 2 — Mobile Compact Context Row */}
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="md:hidden mt-3 w-full min-h-[48px] bg-white/65 backdrop-blur-md border border-slate-900/10 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2.5 text-left shadow-xs focus:outline-none focus:ring-2 focus:ring-[#00635D]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ECFDF8] border border-teal-200 text-xs font-bold text-[#00635D]">
              {initials}
            </span>
            <span className="text-sm font-bold text-[#0F172A] truncate">
              {patientName}
            </span>
            <code className="shrink-0 rounded-md border border-slate-200 bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F172A]">
              {patientId}
            </code>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#475569]" />
        </button>

        {/* TIER 3 — Desktop 3-Step Glass Segmented Stepper (hidden in ER Break-Glass Mode) */}
        {!isEmergencyMode && (
          <nav
            aria-label="Clinical Workflow Steps"
            className="hidden md:grid grid-cols-3 gap-1 mt-4 mb-6 bg-white/55 backdrop-blur-md border border-slate-900/10 rounded-xl p-1 shadow-xs"
          >
            {stepItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                    isActive
                      ? "bg-[#00635D] text-white shadow-xs"
                      : "bg-transparent text-[#475569] hover:text-[#0F172A] hover:bg-white/60"
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isActive
                        ? "bg-[#5EEAD4]/25 text-white"
                        : "bg-slate-200/75 text-[#475569]"
                    }`}
                  >
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* MOBILE BOTTOM FROSTED-GLASS TAB BAR */}
      {!isEmergencyMode && (
        <nav
          aria-label="Mobile Navigation Tabs"
          className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/85 backdrop-blur-[20px] border-t border-slate-200 px-2 py-1.5 grid grid-cols-3 gap-1"
        >
          {stepItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`min-h-[44px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold whitespace-nowrap transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                  isActive
                    ? "bg-[#ECFDF8] text-[#00635D]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.mobileLabel}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 md:hidden flex justify-end bg-slate-900/40 backdrop-blur-xs"
        >
          <div className="w-80 max-w-[85vw] h-full bg-white border-l border-slate-200 p-5 flex flex-col justify-between shadow-xl overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00635D] text-white font-bold text-xs">
                    H+
                  </span>
                  <span className="text-base font-bold text-[#0F172A]">
                    HealP
                  </span>
                </div>
                <button
                  type="button"
                  aria-label={copy.close}
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-11 w-11 rounded-full border border-slate-200 flex items-center justify-center text-[#475569]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Read-Only Session Badge */}
              <div>
                {role === "doctor" ? (
                  <span
                    className={`w-full min-h-[44px] inline-flex items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold ${
                      isEmergencyMode
                        ? "border-[#E5484D]/40 bg-red-50 text-[#E5484D]"
                        : "border-[#00635D]/25 bg-[#ECFDF8] text-[#00635D]"
                    }`}
                  >
                    {isEmergencyMode ? (
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                    ) : (
                      <Stethoscope className="h-4 w-4 shrink-0" />
                    )}
                    <span className="truncate">{readOnlyRoleLabel}</span>
                  </span>
                ) : (
                  <span className="w-full min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-[#0F172A]">
                    <User className="h-4 w-4 shrink-0 text-[#475569]" />
                    <span>{readOnlyRoleLabel}</span>
                  </span>
                )}
              </div>

              <Link
                href={homeHref}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-[#0F172A]"
              >
                {copy.home}
              </Link>

              {/* System Status */}
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#475569]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        hasHealthMemoryReady ? "bg-emerald-500" : "bg-[#E5484D]"
                      }`}
                    />
                    {copy.healthMemoryLabel}
                  </span>
                  <span className="font-semibold text-[#0F172A]">
                    {hasHealthMemoryReady ? copy.statusReady : copy.statusPending}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#475569]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        hasClinicalAssistantReady
                          ? "bg-emerald-500"
                          : "bg-[#E5484D]"
                      }`}
                    />
                    {copy.clinicalAssistantLabel}
                  </span>
                  <span className="font-semibold text-[#0F172A]">
                    {hasClinicalAssistantReady
                      ? copy.statusReady
                      : copy.statusPending}
                  </span>
                </div>
              </div>

              {!isEmergencyMode && (
                <button
                  type="button"
                  onClick={() => {
                    onQuickFillDemo();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full min-h-[44px] flex items-center gap-2 rounded-xl border border-teal-200 bg-[#ECFDF8] px-3.5 text-sm font-semibold text-[#00635D]"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>{copy.quickFillSample}</span>
                </button>
              )}
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-200">
              {role === "doctor" ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onDoctorSignOut();
                  }}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-[#0F172A] hover:bg-red-50 hover:text-[#E5484D]"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>{copy.endConsultationSignOut}</span>
                </button>
              ) : (
                <>
                  <Link
                    href={doctorGatewayHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-xl border border-teal-200 bg-[#ECFDF8] px-4 text-sm font-semibold text-[#00635D]"
                  >
                    {copy.doctorPortalGateway}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onPatientSignOut();
                    }}
                    className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-[#0F172A]"
                  >
                    <LogOut className="h-4 w-4 text-[#475569]" />
                    <span>{copy.signOut}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE PATIENT DETAILS BOTTOM SHEET */}
      {mobileSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 md:hidden flex items-end bg-slate-900/40 backdrop-blur-xs"
        >
          <div className="w-full rounded-t-2xl bg-white border-t border-slate-200 p-5 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {copy.patientDetailsTitle}
              </h3>
              <button
                type="button"
                aria-label={copy.close}
                onClick={() => setMobileSheetOpen(false)}
                className="h-11 w-11 rounded-full border border-slate-200 flex items-center justify-center text-[#475569]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-4 space-y-2">
              <div className="text-base font-bold text-[#0F172A]">
                {patientName}
                {patientAgeGender ? ` (${patientAgeGender})` : ""}
              </div>
              <div className="font-mono text-sm font-semibold text-[#00635D]">
                {patientId}
              </div>
            </div>

            <button
              type="button"
              onClick={onCopyId}
              className={`w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                copiedId
                  ? "bg-[#ECFDF8] border-[#5EEAD4] text-[#00635D]"
                  : "bg-white border-slate-300 text-[#0F172A]"
              }`}
            >
              {copiedId ? (
                <>
                  <Check className="h-4 w-4 text-[#00635D]" />
                  <span>{copy.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{copy.copyFullId}</span>
                </>
              )}
            </button>

            {role === "doctor" ? (
              <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-[#ECFDF8] p-3.5 text-xs font-semibold text-[#00635D]">
                <Stethoscope className="h-4 w-4 shrink-0" />
                <span>{doctorContextText}</span>
              </div>
            ) : (
              <label className="flex items-start gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-xs font-medium text-[#065F46] leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGranted}
                  onChange={onConsentToggle}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-emerald-400 text-[#00635D] focus:ring-[#00635D]"
                />
                <span>{consentFullText}</span>
              </label>
            )}

            {role === "doctor" ? (
              <Link
                href={switchPatientHref}
                onClick={() => setMobileSheetOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-center rounded-xl bg-[#00635D] text-sm font-semibold text-white"
              >
                {copy.switchPatient}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileSheetOpen(false);
                  onPatientSignOut();
                }}
                className="w-full min-h-[44px] flex items-center justify-center rounded-xl bg-[#00635D] text-sm font-semibold text-white"
              >
                {copy.switchPatient}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
