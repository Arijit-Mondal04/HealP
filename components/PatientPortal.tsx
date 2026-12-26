"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Globe,
  Lock,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { DEMO_PATIENTS } from "@/lib/hospitals";
import type { Language } from "@/lib/i18n";
import { DOCTOR_PORTAL_COPY } from "@/lib/doctor-session";
import { PORTAL_COPY } from "@/lib/portal-i18n";
import {
  clearPatientSessionAndOnboardingStorage,
  computeAgeFromDob,
  findDuplicateCustomPatient,
  formatAgeSexSummary,
  generateSecureHealPId,
  getCustomPatientsServerSnapshot,
  getCustomPatientsSnapshot,
  HEALP_ID_PATTERN,
  hydratePatientProfileFromServer,
  maskPatientName,
  normalizeIndianMobile,
  parseCustomPatients,
  removeCustomPatientFromStorage,
  saveCustomPatientsToStorage,
  subscribeCustomPatients,
  type CustomPatient,
  type PatientSex,
} from "@/lib/patients-store";
import { OtpInputSection } from "@/components/portal/OtpInputSection";
import { PortalNavbar } from "@/components/portal/PortalNavbar";
import { BorderTrail } from "@/components/core/border-trail";
import {
  downloadHealPCardPng,
  PhysicalHealPCard,
} from "@/components/portal/PhysicalHealPCard";

const PatientQrScannerModal = dynamic(
  () =>
    import("@/components/portal/PatientQrScannerModal").then(
      (mod) => mod.PatientQrScannerModal
    ),
  { ssr: false }
);

interface PatientPortalProps {
  initialLanguage?: Language;
}

type PortalMode = "register" | "login";
type RegistrationStep = 1 | 2 | 3 | 4 | "success";

const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

const INPUT_CLASS =
  "w-full min-h-[48px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:border-[#00635D]";

const LABEL_CLASS = "block text-sm font-semibold text-[#0F172A] leading-snug";
const HELPER_CLASS = "text-xs text-[#64748B] leading-relaxed";

export function PatientPortal({ initialLanguage = "en" }: PatientPortalProps) {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const copy = PORTAL_COPY[language];

  const rawCustomPatients = useSyncExternalStore(
    subscribeCustomPatients,
    getCustomPatientsSnapshot,
    getCustomPatientsServerSnapshot
  );

  const customPatients = useMemo<CustomPatient[]>(
    () => parseCustomPatients(rawCustomPatients),
    [rawCustomPatients]
  );

  const [mode, setMode] = useState<PortalMode>("register");
  const [step, setStep] = useState<RegistrationStep>(1);

  // Step 1 fields
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [sex, setSex] = useState<PatientSex | "">("");
  const [preferredLanguage, setPreferredLanguage] =
    useState<Language>(initialLanguage);
  const [optionalOpen, setOptionalOpen] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [locality, setLocality] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [allergyInput, setAllergyInput] = useState("");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [emergencyContact, setEmergencyContact] = useState("");
  const [abhaNumber, setAbhaNumber] = useState("");
  const [step1Errors, setStep1Errors] = useState<{
    name?: string;
    dob?: string;
    sex?: string;
  }>({});

  // Step 2 fields
  const [mobile, setMobile] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(0);
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [step2OtpError, setStep2OtpError] = useState<string | null>(null);

  // Step 3 duplicate check state
  const [matchedProfile, setMatchedProfile] = useState<CustomPatient | null>(
    null
  );

  // Step 4 consent state
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  // Success screen state
  const [createdPatient, setCreatedPatient] = useState<CustomPatient | null>(
    null
  );

  // Returning patient login state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginScannerOpen, setLoginScannerOpen] = useState(false);
  const [loginScannedBadgeId, setLoginScannedBadgeId] = useState<string | null>(
    null
  );
  const [loginTargetId, setLoginTargetId] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginOtpDigits, setLoginOtpDigits] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [loginOtpError, setLoginOtpError] = useState<string | null>(null);
  const [loginResendTimer, setLoginResendTimer] = useState(0);
  const [hydratingLogin, setHydratingLogin] = useState(false);

  // Collapsed demo drawer & deletion state
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<CustomPatient | null>(
    null
  );
  const [deletingPatient, setDeletingPatient] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBanner, setDeleteBanner] = useState<string | null>(null);

  // Shared 30-second countdown timers
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  useEffect(() => {
    if (loginResendTimer <= 0) return;
    const id = window.setInterval(() => {
      setLoginResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [loginResendTimer]);

  useEffect(() => {
    clearPatientSessionAndOnboardingStorage();

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        clearPatientSessionAndOnboardingStorage();
        setMode("register");
        setStep(1);
        setCreatedPatient(null);
        setLoginScannerOpen(false);
        setLoginScannedBadgeId(null);
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  function buildDashboardUrl(patientId: string, withConsent = false): string {
    const query = new URLSearchParams();
    if (language === "bn") query.set("lang", "bn");
    if (withConsent) query.set("consent", "1");
    const qs = query.toString();
    return `/dashboard/${encodeURIComponent(patientId)}${qs ? `?${qs}` : ""}`;
  }

  function handleLanguageSwitch(nextLang: Language) {
    setLanguage(nextLang);
    setPreferredLanguage(nextLang);
  }

  function switchMode(nextMode: PortalMode) {
    setMode(nextMode);
    setLoginScannerOpen(false);
    setLoginScannedBadgeId(null);
    setLoginError(null);
    setLoginOtpError(null);
    setStep2Error(null);
    setStep2OtpError(null);
    setConsentError(null);
  }

  function addAllergyChip() {
    const cleaned = allergyInput.trim();
    if (!cleaned) return;
    if (!allergies.some((a) => a.toLowerCase() === cleaned.toLowerCase())) {
      setAllergies([...allergies, cleaned]);
    }
    setAllergyInput("");
  }

  function removeAllergyChip(item: string) {
    setAllergies(allergies.filter((a) => a !== item));
  }

  function handleStep1Continue() {
    const errors: { name?: string; dob?: string; sex?: string } = {};
    if (!fullName.trim()) {
      errors.name = copy.step1.fullNameError;
    }
    if (!dob.trim()) {
      errors.dob = copy.step1.dobError;
    }
    if (!sex) {
      errors.sex = copy.step1.sexError;
    }

    setStep1Errors(errors);
    if (Object.keys(errors).length > 0) return;

    setResendTimer(30);
    setStep(2);
  }

  function handleStep2Verify() {
    setStep2Error(null);
    setStep2OtpError(null);

    const normalized = normalizeIndianMobile(mobile);
    if (normalized.length !== 10) {
      setStep2Error(copy.step2.mobileError);
      return;
    }

    const code = otpDigits.join("");
    if (code.length !== 6) {
      setStep2OtpError(copy.step2.otpError);
      return;
    }

    const duplicate = findDuplicateCustomPatient(
      customPatients,
      fullName,
      normalized
    );

    if (duplicate) {
      setMatchedProfile(duplicate);
      setStep(3);
    } else {
      setMatchedProfile(null);
      setStep(4);
    }
  }

  function handleCreateHealPId() {
    setConsentError(null);
    if (!consentChecked) {
      setConsentError(copy.step4.consentError);
      return;
    }

    const existingIds = new Set<string>([
      ...DEMO_PATIENTS.map((d) => d.id),
      ...customPatients.map((c) => c.id),
    ]);
    const generatedId = generateSecureHealPId(existingIds);
    const finalSex: PatientSex = sex === "" ? "other" : sex;

    const newProfile: CustomPatient = {
      id: generatedId,
      name: fullName.trim(),
      ageGender: formatAgeSexSummary(dob, finalSex),
      dob,
      sex: finalSex,
      preferredLanguage,
      mobile: normalizeIndianMobile(mobile),
      guardianName: guardianName.trim() || undefined,
      locality: locality.trim() || undefined,
      bloodGroup: bloodGroup || undefined,
      allergies: allergies.length > 0 ? allergies : undefined,
      emergencyContact: emergencyContact.trim() || undefined,
      abhaNumber: abhaNumber.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveCustomPatientsToStorage([newProfile, ...customPatients]);
    setCreatedPatient(newProfile);
    setStep("success");

    // Persist consented registration metadata into the patient's isolated Geniffy space
    void fetch("/api/patient-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: newProfile.id,
        consent: true,
        name: newProfile.name,
        ageGender: newProfile.ageGender,
        dob: newProfile.dob,
        sex: newProfile.sex,
        preferredLanguage: newProfile.preferredLanguage,
        bloodGroup: newProfile.bloodGroup,
        allergies: newProfile.allergies,
        locality: newProfile.locality,
      }),
    }).catch(() => {
      // Non-blocking: localStorage profile remains active immediately
    });
  }

  function handleResetForNewRegistration() {
    clearPatientSessionAndOnboardingStorage();
    setStep(1);
    setFullName("");
    setDob("");
    setSex("");
    setOptionalOpen(false);
    setGuardianName("");
    setLocality("");
    setBloodGroup("");
    setAllergies([]);
    setAllergyInput("");
    setEmergencyContact("");
    setAbhaNumber("");
    setStep1Errors({});
    setMobile("");
    setOtpDigits(["", "", "", "", "", ""]);
    setResendTimer(0);
    setStep2Error(null);
    setStep2OtpError(null);
    setMatchedProfile(null);
    setConsentChecked(false);
    setConsentError(null);
    setCreatedPatient(null);
  }

  function handleLoginRequestOtp() {
    setLoginError(null);
    setLoginOtpError(null);
    const raw = loginIdentifier.trim();
    if (!raw) {
      setLoginError(copy.login.identifierInvalidError);
      return;
    }

    const digitsOnly = normalizeIndianMobile(raw);
    const looksLikeMobile =
      /^[+\d\s-]+$/.test(raw) && !raw.toUpperCase().startsWith("HP-");

    if (looksLikeMobile && digitsOnly.length === 10) {
      const found = customPatients.find(
        (p) => p.mobile && normalizeIndianMobile(p.mobile) === digitsOnly
      );
      if (!found) {
        setLoginError(copy.login.mobileNotFoundError);
        return;
      }
      setLoginTargetId(found.id);
      setLoginOtpDigits(["", "", "", "", "", ""]);
      setLoginResendTimer(30);
      return;
    }

    if (!HEALP_ID_PATTERN.test(raw)) {
      setLoginError(copy.login.identifierInvalidError);
      return;
    }

    const exactStored =
      customPatients.find((p) => p.id.toLowerCase() === raw.toLowerCase()) ??
      DEMO_PATIENTS.find((p) => p.id.toLowerCase() === raw.toLowerCase());

    setLoginTargetId(exactStored ? exactStored.id : raw);
    setLoginOtpDigits(["", "", "", "", "", ""]);
    setLoginResendTimer(30);
  }

  async function handleLoginVerify() {
    setLoginOtpError(null);
    if (!loginTargetId || hydratingLogin) return;
    if (loginOtpDigits.join("").length !== 6) {
      setLoginOtpError(copy.step2.otpError);
      return;
    }

    const normalizedTarget = loginTargetId.trim().toLowerCase();
    const isDemo = DEMO_PATIENTS.some(
      (d) => d.id.toLowerCase() === normalizedTarget
    );
    const localProfile = customPatients.find(
      (p) => p.id.toLowerCase() === normalizedTarget
    );

    if (!isDemo && (!localProfile?.name || !localProfile?.ageGender)) {
      setHydratingLogin(true);
      try {
        await hydratePatientProfileFromServer(loginTargetId);
      } finally {
        setHydratingLogin(false);
      }
    }

    router.push(buildDashboardUrl(loginTargetId, true));
  }

  async function handleConfirmDeletePatient() {
    if (!patientToDelete) return;
    setDeleteError(null);
    setDeleteBanner(null);
    setDeletingPatient(true);

    try {
      const res = await fetch(
        `/api/memory?patientId=${encodeURIComponent(patientToDelete.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok && res.status !== 404) {
        setDeleteError("Failed to erase patient memory.");
        return;
      }
      const deletedId = patientToDelete.id;
      const deletedName = patientToDelete.name;
      removeCustomPatientFromStorage(deletedId);
      setPatientToDelete(null);
      setDeleteBanner(
        `${copy.demoDrawer.deletedPrefix}: ${deletedName} (${deletedId})`
      );
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Network error deleting profile."
      );
    } finally {
      setDeletingPatient(false);
    }
  }

  // Resolve primary mobile bottom bar action cleanly
  function getActivePrimaryAction(): {
    label: string;
    onClick: () => void;
  } | null {
    if (mode === "login") {
      return loginTargetId
        ? {
            label: copy.login.verifyAndOpenButton,
            onClick: handleLoginVerify,
          }
        : {
            label: copy.login.sendOtpButton,
            onClick: handleLoginRequestOtp,
          };
    }

    if (step === 1) {
      return {
        label: copy.step1.continueButton,
        onClick: handleStep1Continue,
      };
    }
    if (step === 2) {
      return {
        label: copy.step2.verifyButton,
        onClick: handleStep2Verify,
      };
    }
    if (step === 3 && matchedProfile) {
      return {
        label: copy.step3.confirmExisting,
        onClick: () => router.push(buildDashboardUrl(matchedProfile.id, true)),
      };
    }
    if (step === 4) {
      return {
        label: copy.step4.createButton,
        onClick: handleCreateHealPId,
      };
    }
    if (step === "success" && createdPatient) {
      return {
        label: copy.success.openDashboard,
        onClick: () => router.push(buildDashboardUrl(createdPatient.id, true)),
      };
    }
    return null;
  }

  const activeMobileAction = getActivePrimaryAction();
  const numericStep = step === "success" ? 4 : step;

  const matchedAge = matchedProfile
    ? computeAgeFromDob(matchedProfile.dob)
    : null;
  const matchedSummaryParts = matchedProfile
    ? [
        maskPatientName(matchedProfile.name),
        matchedAge !== null
          ? `${matchedAge} ${copy.step3.ageUnit}`
          : matchedProfile.ageGender ?? null,
        matchedProfile.locality ?? null,
      ].filter(Boolean)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#ECFDF8] via-[#F8FAFB] to-[#F8FAFB] text-[#0F172A]">
      <PortalNavbar
        language={language}
        onLanguageChange={handleLanguageSwitch}
        switchPortal={{
          href: language === "bn" ? "/doctor?lang=bn" : "/doctor",
          desktopLabel: DOCTOR_PORTAL_COPY[language].patientPortalLink,
          mobileLabel: language === "bn" ? "ডাক্তার →" : "Doctors →",
        }}
      />

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 md:py-12 pb-28 md:pb-16">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-center gap-8">
          {/* Left / Center Primary Column */}
          <div className="w-full max-w-[560px] mx-auto lg:mx-0 space-y-5">
            {/* Top Mode Switch above Main Card */}
            {step !== "success" && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-[#475569] leading-relaxed">
                {mode === "register" ? (
                  <>
                    <span>{copy.modeSwitch.alreadyHaveId}</span>
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-semibold text-[#00635D] underline underline-offset-4 hover:text-[#004D48] focus:outline-none focus:ring-2 focus:ring-[#00635D] rounded"
                    >
                      {copy.modeSwitch.loginAction}
                    </button>
                  </>
                ) : (
                  <>
                    <span>{copy.modeSwitch.newToHealP}</span>
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-semibold text-[#00635D] underline underline-offset-4 hover:text-[#004D48] focus:outline-none focus:ring-2 focus:ring-[#00635D] rounded"
                    >
                      {copy.modeSwitch.createAction}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Main Centered Registration / Login / Success Card */}
            <div className="relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm">
              <BorderTrail size={110} />
              {/* 4-Step Progress Indicator */}
              {mode === "register" && step !== "success" && (
                <div className="mb-8 space-y-3">
                  {/* Desktop 4-Step Horizontal Stepper */}
                  <ol className="hidden sm:grid grid-cols-4 gap-2">
                    {copy.stepper.steps.map((label, idx) => {
                      const stepNumber = idx + 1;
                      const isDone = numericStep > stepNumber;
                      const isCurrent = numericStep === stepNumber;
                      return (
                        <li key={label} className="space-y-1.5">
                          <div
                            className={`h-1.5 w-full rounded-full transition-colors ${
                              isDone || isCurrent
                                ? "bg-[#00635D]"
                                : "bg-slate-200"
                            }`}
                          />
                          <div className="flex items-center gap-1.5 text-xs leading-snug">
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                                isDone
                                  ? "bg-[#00635D] text-white"
                                  : isCurrent
                                  ? "bg-[#ECFDF8] border border-[#00635D] text-[#00635D]"
                                  : "bg-slate-100 text-[#64748B]"
                              }`}
                            >
                              {isDone ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                stepNumber
                              )}
                            </span>
                            <span
                              className={`font-medium ${
                                isCurrent
                                  ? "text-[#0F172A] font-semibold"
                                  : isDone
                                  ? "text-[#00635D]"
                                  : "text-[#64748B]"
                              }`}
                            >
                              {label}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  {/* Mobile Compact Progress Bar */}
                  <div className="sm:hidden space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#00635D]">
                        {copy.stepper.stepOf} {numericStep} / 4
                      </span>
                      <span className="text-[#475569]">
                        {copy.stepper.steps[numericStep - 1]}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        style={{ width: `${(numericStep / 4) * 100}%` }}
                        className="h-full rounded-full bg-[#00635D] transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait">
                {/* REGISTER FLOW */}
                {mode === "register" && step === 1 && (
                  <motion.div
                    key="reg-step-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-8"
                  >
                    <div className="space-y-1.5">
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                        {copy.step1.heading}
                      </h1>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {copy.step1.subheading}
                      </p>
                    </div>

                    <div className="space-y-6">
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="portal-full-name"
                          className={LABEL_CLASS}
                        >
                          {copy.step1.fullNameLabel}
                        </label>
                        <input
                          id="portal-full-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (step1Errors.name) {
                              setStep1Errors({ ...step1Errors, name: undefined });
                            }
                          }}
                          placeholder={copy.step1.fullNamePlaceholder}
                          className={`${INPUT_CLASS} ${
                            step1Errors.name
                              ? "border-[#E5484D]"
                              : "border-slate-300"
                          }`}
                        />
                        <p className={HELPER_CLASS}>
                          {copy.step1.fullNameHelper}
                        </p>
                        {step1Errors.name && (
                          <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
                            {step1Errors.name}
                          </p>
                        )}
                      </div>

                      {/* Date of Birth */}
                      <div className="space-y-1.5">
                        <label htmlFor="portal-dob" className={LABEL_CLASS}>
                          {copy.step1.dobLabel}
                        </label>
                        <input
                          id="portal-dob"
                          type="date"
                          value={dob}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={(e) => {
                            setDob(e.target.value);
                            if (step1Errors.dob) {
                              setStep1Errors({ ...step1Errors, dob: undefined });
                            }
                          }}
                          className={`${INPUT_CLASS} ${
                            step1Errors.dob
                              ? "border-[#E5484D]"
                              : "border-slate-300"
                          }`}
                        />
                        <p className={HELPER_CLASS}>{copy.step1.dobHelper}</p>
                        {step1Errors.dob && (
                          <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
                            {step1Errors.dob}
                          </p>
                        )}
                      </div>

                      {/* Sex: 3 Equal 48px Segmented Buttons */}
                      <div className="space-y-2">
                        <span className={LABEL_CLASS}>
                          {copy.step1.sexLabel}
                        </span>
                        <div className="grid grid-cols-3 gap-2.5">
                          {(["male", "female", "other"] as const).map(
                            (option) => {
                              const selected = sex === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() => {
                                    setSex(option);
                                    if (step1Errors.sex) {
                                      setStep1Errors({
                                        ...step1Errors,
                                        sex: undefined,
                                      });
                                    }
                                  }}
                                  className={`min-h-[48px] rounded-xl border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                                    selected
                                      ? "border-[#00635D] bg-[#ECFDF8] text-[#00635D]"
                                      : "border-slate-300 bg-white text-[#475569] hover:border-slate-400"
                                  }`}
                                >
                                  {copy.step1.sexOptions[option]}
                                </button>
                              );
                            }
                          )}
                        </div>
                        {step1Errors.sex && (
                          <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
                            {step1Errors.sex}
                          </p>
                        )}
                      </div>

                      {/* Preferred Language */}
                      <div className="space-y-2">
                        <span className={LABEL_CLASS}>
                          {copy.step1.languageLabel}
                        </span>
                        <div className="grid grid-cols-2 gap-2.5">
                          {(["en", "bn"] as const).map((langOpt) => {
                            const selected = preferredLanguage === langOpt;
                            return (
                              <button
                                key={langOpt}
                                type="button"
                                onClick={() => handleLanguageSwitch(langOpt)}
                                className={`min-h-[48px] rounded-xl border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#00635D] ${
                                  selected
                                    ? "border-[#00635D] bg-[#ECFDF8] text-[#00635D]"
                                    : "border-slate-300 bg-white text-[#475569] hover:border-slate-400"
                                }`}
                              >
                                {langOpt === "en" ? "English" : "বাংলা"}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Collapsible Optional Details Accordion */}
                      <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOptionalOpen((prev) => !prev)}
                          aria-expanded={optionalOpen}
                          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#0F172A] hover:bg-slate-100/70 transition focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#00635D]"
                        >
                          <span className="leading-relaxed">
                            {copy.step1.optionalToggle}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#00635D] transition-transform duration-200 ${
                              optionalOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {optionalOpen && (
                          <div className="px-4 pb-5 pt-2 border-t border-slate-200 space-y-6">
                            {/* Guardian */}
                            <div className="space-y-1.5">
                              <label
                                htmlFor="portal-guardian"
                                className={LABEL_CLASS}
                              >
                                {copy.step1.guardianLabel}
                              </label>
                              <input
                                id="portal-guardian"
                                type="text"
                                value={guardianName}
                                onChange={(e) => setGuardianName(e.target.value)}
                                placeholder={copy.step1.guardianPlaceholder}
                                className={`${INPUT_CLASS} border-slate-300`}
                              />
                            </div>

                            {/* Locality / PIN */}
                            <div className="space-y-1.5">
                              <label
                                htmlFor="portal-locality"
                                className={LABEL_CLASS}
                              >
                                {copy.step1.localityLabel}
                              </label>
                              <input
                                id="portal-locality"
                                type="text"
                                value={locality}
                                onChange={(e) => setLocality(e.target.value)}
                                placeholder={copy.step1.localityPlaceholder}
                                className={`${INPUT_CLASS} border-slate-300`}
                              />
                            </div>

                            {/* Blood Group */}
                            <div className="space-y-1.5">
                              <label
                                htmlFor="portal-blood-group"
                                className={LABEL_CLASS}
                              >
                                {copy.step1.bloodGroupLabel}
                              </label>
                              <select
                                id="portal-blood-group"
                                value={bloodGroup}
                                onChange={(e) => setBloodGroup(e.target.value)}
                                className={`${INPUT_CLASS} border-slate-300`}
                              >
                                <option value="">
                                  {copy.step1.bloodGroupPlaceholder}
                                </option>
                                {BLOOD_GROUPS.map((bg) => (
                                  <option key={bg} value={bg}>
                                    {bg}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Known Allergies (Coral #E5484D chips) */}
                            <div className="space-y-2">
                              <label
                                htmlFor="portal-allergies"
                                className={LABEL_CLASS}
                              >
                                {copy.step1.allergiesLabel}
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  id="portal-allergies"
                                  type="text"
                                  value={allergyInput}
                                  onChange={(e) =>
                                    setAllergyInput(e.target.value)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      addAllergyChip();
                                    }
                                  }}
                                  placeholder={copy.step1.allergiesPlaceholder}
                                  className={`${INPUT_CLASS} border-slate-300`}
                                />
                                <button
                                  type="button"
                                  onClick={addAllergyChip}
                                  className="min-h-[48px] shrink-0 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-[#00635D] inline-flex items-center gap-1"
                                >
                                  <Plus className="h-4 w-4" />
                                  <span>{copy.step1.allergiesAdd}</span>
                                </button>
                              </div>

                              {allergies.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-1">
                                  {allergies.map((item) => (
                                    <span
                                      key={item}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-[#E5484D]"
                                    >
                                      <span>{item}</span>
                                      <button
                                        type="button"
                                        aria-label={`Remove ${item}`}
                                        onClick={() => removeAllergyChip(item)}
                                        className="rounded-full hover:bg-red-100 p-0.5 focus:outline-none"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Emergency Contact */}
                            <div className="space-y-1.5">
                              <label
                                htmlFor="portal-emergency"
                                className={LABEL_CLASS}
                              >
                                {copy.step1.emergencyLabel}
                              </label>
                              <input
                                id="portal-emergency"
                                type="text"
                                value={emergencyContact}
                                onChange={(e) =>
                                  setEmergencyContact(e.target.value)
                                }
                                placeholder={copy.step1.emergencyPlaceholder}
                                className={`${INPUT_CLASS} border-slate-300`}
                              />
                            </div>

                            {/* ABHA Number */}
                            <div className="space-y-1.5">
                              <label
                                htmlFor="portal-abha"
                                className={LABEL_CLASS}
                              >
                                {copy.step1.abhaLabel}
                              </label>
                              <input
                                id="portal-abha"
                                type="text"
                                value={abhaNumber}
                                onChange={(e) => setAbhaNumber(e.target.value)}
                                placeholder={copy.step1.abhaPlaceholder}
                                className={`${INPUT_CLASS} border-slate-300`}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Desktop Primary Action + Trust Note */}
                    <div className="space-y-3 pt-2">
                      <button
                        type="button"
                        onClick={handleStep1Continue}
                        className="hidden md:flex w-full min-h-[48px] items-center justify-center rounded-xl bg-[#00635D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                      >
                        {copy.step1.continueButton}
                      </button>
                      <p className="text-center text-xs text-[#64748B] leading-relaxed">
                        {copy.step1.trustNote}
                      </p>
                    </div>
                  </motion.div>
                )}

                {mode === "register" && step === 2 && (
                  <motion.div
                    key="reg-step-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-8"
                  >
                    <div className="space-y-1.5">
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                        {copy.step2.heading}
                      </h1>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {copy.step2.subheading}
                      </p>
                    </div>

                    <div className="space-y-6">
                      {/* Mobile Number with Locked +91 Prefix */}
                      <div className="space-y-1.5">
                        <label htmlFor="portal-mobile" className={LABEL_CLASS}>
                          {copy.step2.mobileLabel}
                        </label>
                        <div className="flex items-stretch">
                          <span className="inline-flex min-h-[48px] items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-100 px-3.5 text-sm font-semibold text-[#0F172A] select-none">
                            +91
                          </span>
                          <input
                            id="portal-mobile"
                            type="tel"
                            inputMode="numeric"
                            value={mobile}
                            onChange={(e) => {
                              setMobile(e.target.value);
                              if (step2Error) setStep2Error(null);
                            }}
                            placeholder={copy.step2.mobilePlaceholder}
                            className={`w-full min-h-[48px] rounded-r-xl border bg-white px-3.5 py-2.5 text-sm font-mono text-[#0F172A] placeholder:font-sans placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:border-[#00635D] ${
                              step2Error ? "border-[#E5484D]" : "border-slate-300"
                            }`}
                          />
                        </div>
                        <p className={HELPER_CLASS}>
                          {copy.step2.mobileHelper}
                        </p>
                        {step2Error && (
                          <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
                            {step2Error}
                          </p>
                        )}
                      </div>

                      <OtpInputSection
                        digits={otpDigits}
                        onChangeDigits={(next) => {
                          setOtpDigits(next);
                          if (step2OtpError) setStep2OtpError(null);
                        }}
                        label={copy.step2.otpLabel}
                        demoNote={copy.step2.otpDemoNote}
                        error={step2OtpError}
                        resendSeconds={resendTimer}
                        resendCountdownPrefix={copy.step2.resendCountdownPrefix}
                        resendButtonLabel={copy.step2.resendOtpButton}
                        onResend={() => setResendTimer(30)}
                      />

                      <div className="hidden md:flex items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#475569] hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-[#00635D]"
                        >
                          {copy.step2.backButton}
                        </button>
                        <button
                          type="button"
                          onClick={handleStep2Verify}
                          className="flex-1 min-h-[48px] rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                        >
                          {copy.step2.verifyButton}
                        </button>
                      </div>

                      {/* Mobile Back Link */}
                      <div className="md:hidden">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-sm font-semibold text-[#475569] hover:text-[#0F172A] underline underline-offset-4"
                        >
                          ← {copy.step2.backButton}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {mode === "register" && step === 3 && matchedProfile && (
                  <motion.div
                    key="reg-step-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-8"
                  >
                    <div className="space-y-1.5">
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                        {copy.step3.heading}
                      </h1>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {copy.step3.subheading}
                      </p>
                    </div>

                    <div className="rounded-2xl border-2 border-[#5EEAD4] bg-[#ECFDF8] p-5 space-y-4">
                      <div className="text-sm font-bold text-[#0F172A]">
                        {copy.step3.matchTitle}
                      </div>

                      <div className="rounded-xl border border-teal-200 bg-white px-4 py-3 text-sm font-semibold text-[#0F172A]">
                        {matchedSummaryParts.join(" · ")}
                      </div>

                      <div className="space-y-3 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              buildDashboardUrl(matchedProfile.id, true)
                            )
                          }
                          className="w-full min-h-[48px] rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                        >
                          {copy.step3.confirmExisting}
                        </button>

                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() => setStep(4)}
                            className="min-h-[44px] px-2 text-sm font-semibold text-[#00635D] underline underline-offset-4 hover:text-[#004D48] focus:outline-none focus:ring-2 focus:ring-[#00635D] rounded"
                          >
                            {copy.step3.createNew}
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-sm font-semibold text-[#475569] hover:text-[#0F172A] underline underline-offset-4"
                    >
                      ← {copy.step3.backButton}
                    </button>
                  </motion.div>
                )}

                {mode === "register" && step === 4 && (
                  <motion.div
                    key="reg-step-4"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-8"
                  >
                    <div className="space-y-1.5">
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                        {copy.step4.heading}
                      </h1>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {copy.step4.subheading}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div
                        className={`rounded-xl border bg-[#F8FAFB] p-4 ${
                          consentError ? "border-[#E5484D]" : "border-slate-200"
                        }`}
                      >
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={consentChecked}
                            onChange={(e) => {
                              setConsentChecked(e.target.checked);
                              if (consentError) setConsentError(null);
                            }}
                            className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 text-[#00635D] focus:ring-2 focus:ring-[#00635D]"
                          />
                          <span className="text-sm text-[#0F172A] leading-relaxed">
                            {copy.step4.consentLabel}{" "}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setPrivacyModalOpen(true);
                              }}
                              className="font-semibold text-[#00635D] underline underline-offset-4 hover:text-[#004D48] focus:outline-none focus:ring-2 focus:ring-[#00635D] rounded"
                            >
                              {copy.step4.privacyPolicyLink}
                            </button>
                          </span>
                        </label>
                      </div>

                      {consentError && (
                        <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
                          {consentError}
                        </p>
                      )}
                    </div>

                    <div className="hidden md:flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(matchedProfile ? 3 : 2)}
                        className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#475569] hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-[#00635D]"
                      >
                        {copy.step4.backButton}
                      </button>
                      <button
                        type="button"
                        onClick={handleCreateHealPId}
                        className="flex-1 min-h-[48px] rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                      >
                        {copy.step4.createButton}
                      </button>
                    </div>

                    <div className="md:hidden">
                      <button
                        type="button"
                        onClick={() => setStep(matchedProfile ? 3 : 2)}
                        className="text-sm font-semibold text-[#475569] hover:text-[#0F172A] underline underline-offset-4"
                      >
                        ← {copy.step4.backButton}
                      </button>
                    </div>
                  </motion.div>
                )}

                {mode === "register" && step === "success" && createdPatient && (
                  <motion.div
                    key="reg-success"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-8"
                  >
                    <div className="text-center space-y-3">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF8] text-[#00635D]">
                        <Check className="h-6 w-6 stroke-[2.5]" />
                      </div>
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                        {copy.success.heading}
                      </h1>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {copy.success.subheading}
                      </p>
                    </div>

                    <PhysicalHealPCard
                      patientName={createdPatient.name}
                      healPId={createdPatient.id}
                      badgeLabel={copy.success.badgeLabel}
                      copyLabel={copy.success.copyButton}
                      copiedLabel={copy.success.copiedFeedback}
                      footerLine={copy.success.footerLine}
                    />

                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          href={buildDashboardUrl(createdPatient.id, true)}
                          className="hidden md:inline-flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                        >
                          <span>{copy.success.openDashboard}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            downloadHealPCardPng({
                              patientName: createdPatient.name,
                              healPId: createdPatient.id,
                              badgeLabel: copy.success.badgeLabel,
                              footerLine: copy.success.footerLine,
                            })
                          }
                          className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-[#00635D]"
                        >
                          <Download className="h-4 w-4 text-[#00635D]" />
                          <span>{copy.success.saveIdCard}</span>
                        </button>
                      </div>

                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={handleResetForNewRegistration}
                          className="text-xs font-semibold text-[#475569] hover:text-[#00635D] underline underline-offset-4"
                        >
                          {copy.success.registerAnother}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* RETURNING PATIENT LOGIN FLOW */}
                {mode === "login" && (
                  <motion.div
                    key="returning-login"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="space-y-8"
                  >
                    <div className="space-y-1.5">
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                        {copy.login.heading}
                      </h1>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {copy.login.subheading}
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="portal-login-id"
                          className={LABEL_CLASS}
                        >
                          {copy.login.identifierLabel}
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            id="portal-login-id"
                            type="text"
                            value={loginIdentifier}
                            disabled={Boolean(loginTargetId)}
                            onChange={(e) => {
                              setLoginIdentifier(e.target.value);
                              if (loginError) setLoginError(null);
                              if (loginScannedBadgeId) {
                                setLoginScannedBadgeId(null);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !loginTargetId) {
                                e.preventDefault();
                                handleLoginRequestOtp();
                              }
                            }}
                            placeholder={copy.login.identifierPlaceholder}
                            className={`${INPUT_CLASS} flex-1 font-mono placeholder:font-sans disabled:bg-slate-50 disabled:text-slate-600 ${
                              loginError ? "border-[#E5484D]" : "border-slate-300"
                            }`}
                          />
                          <button
                            type="button"
                            disabled={Boolean(loginTargetId)}
                            onClick={() => setLoginScannerOpen(true)}
                            className="min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[#00635D]/25 bg-[#ECFDF8] px-4 text-xs sm:text-sm font-semibold text-[#00635D] hover:bg-teal-100/70 transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#00635D]"
                          >
                            <QrCode className="h-4 w-4 shrink-0" />
                            <span>{copy.login.scanQrButton}</span>
                          </button>
                        </div>
                        {loginScannedBadgeId && (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-[#ECFDF8] px-2.5 py-1 text-xs font-semibold text-[#00635D]">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {copy.login.scannedPrefix}:{" "}
                              <span className="font-mono">
                                {loginScannedBadgeId}
                              </span>
                            </span>
                          </div>
                        )}
                        <p className={HELPER_CLASS}>
                          {copy.login.identifierHelper}
                        </p>
                        {loginError && (
                          <p className="text-xs font-medium text-[#E5484D] leading-relaxed">
                            {loginError}
                          </p>
                        )}
                      </div>

                      {!loginTargetId ? (
                        <button
                          type="button"
                          onClick={handleLoginRequestOtp}
                          className="hidden md:flex w-full min-h-[48px] items-center justify-center rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                        >
                          {copy.login.sendOtpButton}
                        </button>
                      ) : (
                        <div className="space-y-6">
                          <OtpInputSection
                            digits={loginOtpDigits}
                            onChangeDigits={(next) => {
                              setLoginOtpDigits(next);
                              if (loginOtpError) setLoginOtpError(null);
                            }}
                            label={copy.step2.otpLabel}
                            demoNote={copy.step2.otpDemoNote}
                            error={loginOtpError}
                            resendSeconds={loginResendTimer}
                            resendCountdownPrefix={
                              copy.step2.resendCountdownPrefix
                            }
                            resendButtonLabel={copy.step2.resendOtpButton}
                            onResend={() => setLoginResendTimer(30)}
                          />

                          {/* #ECFDF8 Lock Security Note */}
                          <div className="rounded-xl border border-teal-200/80 bg-[#ECFDF8] p-3.5 flex items-start gap-2.5 text-xs text-[#0F172A] leading-relaxed">
                            <Lock className="h-4 w-4 shrink-0 text-[#00635D] mt-0.5" />
                            <span>{copy.login.lockNote}</span>
                          </div>

                          <div className="space-y-3">
                            <button
                              type="button"
                              disabled={hydratingLogin}
                              onClick={() => void handleLoginVerify()}
                              className="hidden md:flex w-full min-h-[48px] items-center justify-center rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-60 transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                            >
                              {copy.login.verifyAndOpenButton}
                            </button>
                            <div className="text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setLoginTargetId(null);
                                  setLoginOtpError(null);
                                  setLoginScannedBadgeId(null);
                                }}
                                className="text-xs font-semibold text-[#00635D] underline underline-offset-4 hover:text-[#004D48]"
                              >
                                {copy.login.changeIdentifier}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 6. Collapsed Demo Drawer (Bottom of Page) */}
            <div className="pt-2">
              <div className="rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setDemoDrawerOpen((prev) => !prev)}
                  aria-expanded={demoDrawerOpen}
                  className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#00635D]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="rounded-md bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {copy.demoDrawer.badge}
                    </span>
                    <span>{copy.demoDrawer.triggerLabel}</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#475569] transition-transform duration-200 ${
                      demoDrawerOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {demoDrawerOpen && (
                  <div className="border-t border-slate-200 bg-[#F8FAFB] p-4 space-y-3">
                    {deleteBanner && (
                      <div className="rounded-xl border border-teal-200 bg-[#ECFDF8] px-3.5 py-2.5 text-xs font-medium text-[#00635D] flex items-center justify-between gap-2">
                        <span>{deleteBanner}</span>
                        <button
                          type="button"
                          onClick={() => setDeleteBanner(null)}
                          className="font-semibold underline"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {DEMO_PATIENTS.map((demo) => (
                        <div
                          key={demo.id}
                          className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-[#0F172A]">
                                {language === "bn" ? demo.nameBn : demo.name}
                              </span>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#475569]">
                                {copy.demoDrawer.demoTag}
                              </span>
                            </div>
                            <div className="text-xs text-[#64748B] font-mono truncate">
                              {demo.id} · {demo.ageSex}
                            </div>
                          </div>
                          <Link
                            href={buildDashboardUrl(demo.id)}
                            className="shrink-0 inline-flex min-h-[36px] items-center rounded-lg px-3 text-xs font-semibold text-[#00635D] hover:bg-[#ECFDF8] transition"
                          >
                            {copy.demoDrawer.openAction}
                          </Link>
                        </div>
                      ))}

                      {customPatients.map((custom) => (
                        <div
                          key={custom.id}
                          className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-[#0F172A]">
                                {custom.name}
                              </span>
                              <span className="rounded bg-[#ECFDF8] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#00635D]">
                                {copy.demoDrawer.savedTag}
                              </span>
                            </div>
                            <div className="text-xs text-[#64748B] font-mono truncate">
                              {custom.id}
                              {custom.ageGender ? ` · ${custom.ageGender}` : ""}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`${copy.demoDrawer.deleteAction} ${custom.name}`}
                              onClick={() => {
                                setDeleteError(null);
                                setPatientToDelete(custom);
                              }}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-[#E5484D] transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <Link
                              href={buildDashboardUrl(custom.id)}
                              className="inline-flex min-h-[36px] items-center rounded-lg px-3 text-xs font-semibold text-[#00635D] hover:bg-[#ECFDF8] transition"
                            >
                              {copy.demoDrawer.openAction}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Slim Sticky Reassurance Side Panel (Desktop lg+) */}
          <aside className="w-[280px] hidden lg:block sticky top-24 shrink-0 bg-[#ECFDF8] border border-teal-200/70 rounded-2xl p-6 space-y-5">
            <h2 className="text-sm font-bold text-[#0F172A] leading-snug">
              {copy.reassurancePanel.title}
            </h2>

            <ul className="space-y-4">
              {copy.reassurancePanel.points.map((point, idx) => {
                const Icon =
                  idx === 0 ? Lock : idx === 1 ? UserCheck : Globe;
                return (
                  <li key={point.title} className="flex items-start gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#00635D] shadow-xs">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#0F172A]">
                        {point.title}
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {point.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      {activeMobileAction && (
        <div className="sticky bottom-0 z-20 md:hidden bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3">
          <button
            type="button"
            onClick={activeMobileAction.onClick}
            className="w-full min-h-[48px] rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D]"
          >
            {activeMobileAction.label}
          </button>
        </div>
      )}

      {/* Privacy Summary Modal */}
      {privacyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-privacy-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF8] text-[#00635D]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h3
                  id="portal-privacy-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  {copy.step4.privacyModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="space-y-2.5 text-sm text-[#475569] leading-relaxed list-disc pl-5">
              {copy.step4.privacyModalPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setPrivacyModalOpen(false)}
              className="w-full min-h-[48px] rounded-xl bg-[#00635D] px-4 text-sm font-semibold text-white hover:bg-[#004D48] transition"
            >
              {copy.step4.privacyModalClose}
            </button>
          </div>
        </div>
      )}

      {/* Delete Saved Profile Confirmation Modal */}
      {patientToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3
              id="portal-delete-title"
              className="text-lg font-bold text-[#0F172A]"
            >
              {copy.demoDrawer.deleteModalTitle}
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              {copy.demoDrawer.deleteModalBody}
            </p>
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-mono font-semibold text-[#E5484D]">
              {patientToDelete.name} · {patientToDelete.id}
            </div>
            {deleteError && (
              <p className="text-xs font-medium text-[#E5484D]">
                {deleteError}
              </p>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deletingPatient}
                onClick={() => {
                  setPatientToDelete(null);
                  setDeleteError(null);
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#475569] hover:bg-slate-50"
              >
                {copy.demoDrawer.deleteCancel}
              </button>
              <button
                type="button"
                disabled={deletingPatient}
                onClick={handleConfirmDeletePatient}
                className="min-h-[44px] rounded-xl bg-[#E5484D] px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deletingPatient
                  ? copy.demoDrawer.deleting
                  : copy.demoDrawer.deleteConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
      {loginScannerOpen && mode === "login" && (
        <PatientQrScannerModal
          onClose={() => setLoginScannerOpen(false)}
          onDetected={(scannedId) => {
            setLoginIdentifier(scannedId);
            setLoginError(null);
            setLoginScannedBadgeId(scannedId);
            setLoginScannerOpen(false);
          }}
          copy={DOCTOR_PORTAL_COPY[language].step2}
        />
      )}
    </div>
  );
}
