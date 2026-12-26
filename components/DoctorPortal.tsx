"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Lock,
  QrCode,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { PortalNavbar } from "@/components/portal/PortalNavbar";
import { BorderTrail } from "@/components/core/border-trail";
import type { Language } from "@/lib/i18n";
import {
  DOCTOR_PORTAL_COPY,
  getDoctorSessionServerSnapshot,
  getDoctorSessionSnapshot,
  parseDoctorSession,
  saveDoctorSession,
  subscribeDoctorSession,
} from "@/lib/doctor-session";
import {
  getCustomPatientsServerSnapshot,
  getCustomPatientsSnapshot,
  HEALP_ID_PATTERN,
  hydratePatientProfileFromServer,
  parseCustomPatients,
  subscribeCustomPatients,
} from "@/lib/patients-store";
import { DEMO_PATIENTS } from "@/lib/hospitals";
import { OtpInputSection } from "@/components/portal/OtpInputSection";

const PatientQrScannerModal = dynamic(
  () =>
    import("@/components/portal/PatientQrScannerModal").then(
      (mod) => mod.PatientQrScannerModal
    ),
  { ssr: false }
);

interface DoctorPortalProps {
  initialLanguage?: Language;
  initialPatientId?: string;
}

const INPUT_CLASS =
  "w-full min-h-[48px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:border-[#00635D]";

const LABEL_CLASS = "block text-sm font-semibold text-[#0F172A] leading-snug";
const HELPER_CLASS = "text-xs text-[#64748B] leading-relaxed";

export function DoctorPortal({
  initialLanguage = "en",
  initialPatientId = "",
}: DoctorPortalProps) {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const copy = DOCTOR_PORTAL_COPY[language];

  const rawDoctorSession = useSyncExternalStore(
    subscribeDoctorSession,
    getDoctorSessionSnapshot,
    getDoctorSessionServerSnapshot
  );

  const savedSession = useMemo(
    () => parseDoctorSession(rawDoctorSession),
    [rawDoctorSession]
  );

  const rawCustomPatients = useSyncExternalStore(
    subscribeCustomPatients,
    getCustomPatientsSnapshot,
    getCustomPatientsServerSnapshot
  );

  const customPatients = useMemo(
    () => parseCustomPatients(rawCustomPatients),
    [rawCustomPatients]
  );

  const [manualStepOverride, setManualStepOverride] = useState<1 | 2 | null>(
    null
  );
  const step: 1 | 2 = manualStepOverride ?? (savedSession ? 2 : 1);
  const [doctorName, setDoctorName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [regId, setRegId] = useState("");
  const [step1Errors, setStep1Errors] = useState<{
    name?: string;
    clinic?: string;
    regId?: string;
  }>({});

  const [patientIdInput, setPatientIdInput] = useState(initialPatientId);
  const [patientIdError, setPatientIdError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannedBadgeId, setScannedBadgeId] = useState<string | null>(null);
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [breakGlassOpen, setBreakGlassOpen] = useState(false);
  const [breakGlassReason, setBreakGlassReason] = useState(
    "Unconscious / Trauma ER"
  );
  const [activatingBreakGlass, setActivatingBreakGlass] = useState(false);
  const [breakGlassError, setBreakGlassError] = useState<string | null>(null);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const activeDoctor = savedSession ?? {
    name: doctorName.trim(),
    clinic: clinicName.trim(),
    regId: regId.trim(),
    signedInAt: "",
  };

  function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    const errors: { name?: string; clinic?: string; regId?: string } = {};
    if (!doctorName.trim()) {
      errors.name = copy.step1.nameError;
    }
    if (!clinicName.trim()) {
      errors.clinic = copy.step1.clinicError;
    }
    if (!regId.trim()) {
      errors.regId = copy.step1.regError;
    }

    setStep1Errors(errors);
    if (Object.keys(errors).length > 0) return;

    saveDoctorSession({
      name: doctorName.trim(),
      clinic: clinicName.trim(),
      regId: regId.trim(),
      signedInAt: new Date().toISOString(),
    });
    setManualStepOverride(2);
  }

  function handleRequestOtp() {
    setPatientIdError(null);
    setOtpError(null);
    const trimmed = patientIdInput.trim();
    if (!HEALP_ID_PATTERN.test(trimmed)) {
      setPatientIdError(copy.step2.patientIdError);
      return;
    }
    setOtpRequested(true);
    setOtpDigits(["", "", "", "", "", ""]);
    setResendTimer(30);
  }

  async function handleVerifyAndOpen() {
    setPatientIdError(null);
    setOtpError(null);

    const trimmed = patientIdInput.trim();
    if (!HEALP_ID_PATTERN.test(trimmed)) {
      setPatientIdError(copy.step2.patientIdError);
      return;
    }

    if (otpDigits.join("").length !== 6) {
      setOtpError(copy.step2.otpError);
      return;
    }

    const exactStored =
      customPatients.find((p) => p.id.toLowerCase() === trimmed.toLowerCase()) ??
      DEMO_PATIENTS.find((p) => p.id.toLowerCase() === trimmed.toLowerCase());
    const resolvedId = exactStored ? exactStored.id : trimmed;

    const isDemo = DEMO_PATIENTS.some(
      (d) => d.id.toLowerCase() === resolvedId.toLowerCase()
    );
    const localProfile = customPatients.find(
      (p) => p.id.toLowerCase() === resolvedId.toLowerCase()
    );
    if (!isDemo && (!localProfile?.name || !localProfile?.ageGender)) {
      await hydratePatientProfileFromServer(resolvedId);
    }

    saveDoctorSession({
      name: activeDoctor.name,
      clinic: activeDoctor.clinic,
      regId: activeDoctor.regId,
      signedInAt: activeDoctor.signedInAt || new Date().toISOString(),
    });

    const query = new URLSearchParams();
    query.set("role", "doctor");
    if (language === "bn") query.set("lang", "bn");

    router.push(`/dashboard/${encodeURIComponent(resolvedId)}?${query.toString()}`);
  }

  async function handleActivateBreakGlass() {
    setPatientIdError(null);
    setBreakGlassError(null);

    const trimmed = patientIdInput.trim();
    if (!HEALP_ID_PATTERN.test(trimmed)) {
      setPatientIdError(copy.step2.patientIdError);
      return;
    }

    const exactStored =
      customPatients.find((p) => p.id.toLowerCase() === trimmed.toLowerCase()) ??
      DEMO_PATIENTS.find((p) => p.id.toLowerCase() === trimmed.toLowerCase());
    const resolvedId = exactStored ? exactStored.id : trimmed;

    setActivatingBreakGlass(true);
    try {
      const res = await fetch("/api/break-glass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: resolvedId,
          doctorName: activeDoctor.name,
          clinicName: activeDoctor.clinic,
          regId: activeDoctor.regId,
          reason: breakGlassReason,
        }),
      });

      if (!res.ok) {
        let message = copy.step2.breakGlassErrorFallback;
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch {
          // Use fallback error copy
        }
        setBreakGlassError(message);
        return;
      }

      saveDoctorSession({
        name: activeDoctor.name,
        clinic: activeDoctor.clinic,
        regId: activeDoctor.regId,
        signedInAt: activeDoctor.signedInAt || new Date().toISOString(),
        breakGlass: {
          patientId: resolvedId,
          reason: breakGlassReason,
          activatedAt: new Date().toISOString(),
        },
      });

      const query = new URLSearchParams();
      query.set("role", "doctor");
      query.set("emergency", "1");
      if (language === "bn") query.set("lang", "bn");

      router.push(
        `/dashboard/${encodeURIComponent(resolvedId)}?${query.toString()}`
      );
    } catch {
      setBreakGlassError(copy.step2.breakGlassErrorFallback);
    } finally {
      setActivatingBreakGlass(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#ECFDF8] via-[#F8FAFB] to-[#F8FAFB] text-[#0F172A]">
      <PortalNavbar
        language={language}
        onLanguageChange={setLanguage}
        switchPortal={{
          href: language === "bn" ? "/patients?lang=bn" : "/patients",
          desktopLabel: `${copy.header.forPatients} →`,
          mobileLabel: language === "bn" ? "রোগী →" : "Patients →",
        }}
      />

      {/* Main Centered Single Card */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-10 md:py-14">
        <div className="relative overflow-hidden w-full max-w-[560px] mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm">
          <BorderTrail size={110} />
          <div className="space-y-8">
          {/* 2-Step Progress Strip */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { num: 1, label: copy.stepper.step1 },
              { num: 2, label: copy.stepper.step2 },
            ].map((item) => {
              const isDone = step > item.num;
              const isCurrent = step === item.num;
              return (
                <div key={item.num} className="space-y-1.5">
                  <div
                    className={`h-1.5 w-full rounded-full ${
                      isDone || isCurrent ? "bg-[#00635D]" : "bg-slate-200"
                    }`}
                  />
                  <div className="flex items-center gap-1.5 text-xs">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        isDone
                          ? "bg-[#00635D] text-white"
                          : isCurrent
                          ? "bg-[#ECFDF8] border border-[#00635D] text-[#00635D]"
                          : "bg-slate-100 text-[#64748B]"
                      }`}
                    >
                      {isDone ? <Check className="h-3 w-3" /> : item.num}
                    </span>
                    <span
                      className={`font-semibold ${
                        isCurrent
                          ? "text-[#0F172A]"
                          : isDone
                          ? "text-[#00635D]"
                          : "text-[#64748B]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form
                key="doc-step-1"
                onSubmit={handleStep1Submit}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="space-y-8"
              >
                <div className="space-y-1.5">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF8] text-[#00635D] mb-1">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                    {copy.step1.heading}
                  </h1>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {copy.step1.subheading}
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Doctor Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="doc-name" className={LABEL_CLASS}>
                      {copy.step1.nameLabel}
                    </label>
                    <input
                      id="doc-name"
                      type="text"
                      value={doctorName}
                      onChange={(e) => {
                        setDoctorName(e.target.value);
                        if (step1Errors.name) {
                          setStep1Errors({ ...step1Errors, name: undefined });
                        }
                      }}
                      placeholder={copy.step1.namePlaceholder}
                      className={`${INPUT_CLASS} ${
                        step1Errors.name ? "border-[#E5484D]" : "border-slate-300"
                      }`}
                    />
                    {step1Errors.name && (
                      <p className="text-xs font-medium text-[#E5484D]">
                        {step1Errors.name}
                      </p>
                    )}
                  </div>

                  {/* Hospital / Clinic Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="doc-clinic" className={LABEL_CLASS}>
                      {copy.step1.clinicLabel}
                    </label>
                    <input
                      id="doc-clinic"
                      type="text"
                      value={clinicName}
                      onChange={(e) => {
                        setClinicName(e.target.value);
                        if (step1Errors.clinic) {
                          setStep1Errors({ ...step1Errors, clinic: undefined });
                        }
                      }}
                      placeholder={copy.step1.clinicPlaceholder}
                      className={`${INPUT_CLASS} ${
                        step1Errors.clinic
                          ? "border-[#E5484D]"
                          : "border-slate-300"
                      }`}
                    />
                    {step1Errors.clinic && (
                      <p className="text-xs font-medium text-[#E5484D]">
                        {step1Errors.clinic}
                      </p>
                    )}
                  </div>

                  {/* Medical Reg / HPR ID */}
                  <div className="space-y-1.5">
                    <label htmlFor="doc-reg-id" className={LABEL_CLASS}>
                      {copy.step1.regLabel}
                    </label>
                    <input
                      id="doc-reg-id"
                      type="text"
                      value={regId}
                      onChange={(e) => {
                        setRegId(e.target.value);
                        if (step1Errors.regId) {
                          setStep1Errors({ ...step1Errors, regId: undefined });
                        }
                      }}
                      placeholder={copy.step1.regPlaceholder}
                      className={`${INPUT_CLASS} font-mono placeholder:font-sans ${
                        step1Errors.regId
                          ? "border-[#E5484D]"
                          : "border-slate-300"
                      }`}
                    />
                    <p className={HELPER_CLASS}>{copy.step1.regHelper}</p>
                    {step1Errors.regId && (
                      <p className="text-xs font-medium text-[#E5484D]">
                        {step1Errors.regId}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                >
                  <span>{copy.step1.submitButton}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="doc-step-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="space-y-8"
              >
                {/* Compact Signed-In Banner */}
                <div className="rounded-xl border border-teal-200/80 bg-[#ECFDF8] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="font-medium text-[#0F172A]">
                    <span className="text-[#475569]">
                      {copy.step2.signedInPrefix}{" "}
                    </span>
                    <strong className="font-bold text-[#00635D]">
                      {activeDoctor.name}
                    </strong>{" "}
                    <span className="text-[#475569]">
                      · {activeDoctor.clinic}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (savedSession) {
                        setDoctorName(savedSession.name);
                        setClinicName(savedSession.clinic);
                        setRegId(savedSession.regId);
                      }
                      setOtpRequested(false);
                      setManualStepOverride(1);
                    }}
                    className="font-semibold text-[#00635D] underline underline-offset-4 hover:text-[#004D48]"
                  >
                    {copy.step2.switchLink}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug">
                    {copy.step2.heading}
                  </h1>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {copy.step2.subheading}
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Patient HealP ID Input + Scan QR Button */}
                  <div className="space-y-1.5">
                    <label htmlFor="doc-patient-id" className={LABEL_CLASS}>
                      {copy.step2.patientIdLabel}
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        id="doc-patient-id"
                        type="text"
                        value={patientIdInput}
                        onChange={(e) => {
                          setPatientIdInput(e.target.value);
                          if (patientIdError) setPatientIdError(null);
                          if (scannedBadgeId) setScannedBadgeId(null);
                        }}
                        placeholder={copy.step2.patientIdPlaceholder}
                        className={`${INPUT_CLASS} flex-1 font-mono placeholder:font-sans ${
                          patientIdError ? "border-[#E5484D]" : "border-slate-300"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setScannerOpen(true)}
                        className="min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[#00635D]/25 bg-[#ECFDF8] px-4 text-xs sm:text-sm font-semibold text-[#00635D] hover:bg-teal-100/70 transition focus:outline-none focus:ring-2 focus:ring-[#00635D]"
                      >
                        <QrCode className="h-4 w-4 shrink-0" />
                        <span>{copy.step2.scanQrButton}</span>
                      </button>
                    </div>
                    {scannedBadgeId && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-[#ECFDF8] px-2.5 py-1 text-xs font-semibold text-[#00635D]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {copy.step2.scannedPrefix}:{" "}
                          <span className="font-mono">{scannedBadgeId}</span>
                        </span>
                      </div>
                    )}
                    <p className={HELPER_CLASS}>
                      {copy.step2.patientIdHelper}
                    </p>
                    {patientIdError && (
                      <p className="text-xs font-medium text-[#E5484D]">
                        {patientIdError}
                      </p>
                    )}
                  </div>

                  {!otpRequested ? (
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      className={`w-full min-h-[48px] rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2 ${
                        scannedBadgeId
                          ? "ring-2 ring-[#00635D] ring-offset-2 shadow-md shadow-[#00635D]/20"
                          : ""
                      }`}
                    >
                      {copy.step2.requestOtpButton}
                    </button>
                  ) : (
                    <div className="space-y-6">
                      <OtpInputSection
                        digits={otpDigits}
                        onChangeDigits={(next) => {
                          setOtpDigits(next);
                          if (otpError) setOtpError(null);
                        }}
                        label={copy.step2.otpLabel}
                        demoNote={copy.step2.otpDemoNote}
                        error={otpError}
                        resendSeconds={resendTimer}
                        resendCountdownPrefix={copy.step2.resendCountdownPrefix}
                        resendButtonLabel={copy.step2.resendOtpButton}
                        onResend={() => setResendTimer(30)}
                      />

                      <div className="rounded-xl border border-teal-200/80 bg-[#ECFDF8] p-3.5 flex items-start gap-2.5 text-xs text-[#0F172A] leading-relaxed">
                        <Lock className="h-4 w-4 shrink-0 text-[#00635D] mt-0.5" />
                        <span>{copy.step2.consentNote}</span>
                      </div>

                      <button
                        type="button"
                        onClick={handleVerifyAndOpen}
                        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00635D] px-5 text-sm font-semibold text-white hover:bg-[#004D48] transition focus:outline-none focus:ring-2 focus:ring-[#00635D] focus:ring-offset-2"
                      >
                        <span>{copy.step2.verifyButton}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {/* Secondary Option: Emergency Break-Glass ER Mode */}
                  <div className="rounded-2xl border border-amber-300/90 bg-amber-50/55 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 border border-red-200 text-[#E5484D]">
                          <ShieldAlert className="h-4 w-4" />
                        </span>
                        <div className="space-y-0.5">
                          <h2 className="text-sm font-bold text-[#0F172A]">
                            {copy.step2.breakGlassTitle}
                          </h2>
                          <p className="text-xs text-[#475569] leading-relaxed">
                            {copy.step2.breakGlassSubtitle}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBreakGlassError(null);
                          setBreakGlassOpen((prev) => !prev);
                        }}
                        className="shrink-0 self-start rounded-xl border border-amber-400/70 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-amber-50 transition focus:outline-none focus:ring-2 focus:ring-[#E5484D]"
                      >
                        {copy.step2.breakGlassToggle}
                      </button>
                    </div>

                    {breakGlassOpen && (
                      <div className="space-y-4 border-t border-amber-200/80 pt-4">
                        <div className="space-y-2">
                          <span className="block text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                            {copy.step2.breakGlassReasonLabel}
                          </span>
                          <div className="grid grid-cols-1 gap-2">
                            {copy.step2.breakGlassReasons.map((item) => {
                              const selected = breakGlassReason === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setBreakGlassReason(item.id)}
                                  className={`min-h-[42px] w-full rounded-xl border px-3.5 py-2 text-left text-xs sm:text-sm font-semibold transition flex items-center justify-between gap-2 ${
                                    selected
                                      ? "border-[#E5484D] bg-red-50 text-[#E5484D]"
                                      : "border-slate-200 bg-white text-[#0F172A] hover:border-amber-300"
                                  }`}
                                >
                                  <span>{item.label}</span>
                                  {selected && (
                                    <Check className="h-4 w-4 shrink-0 text-[#E5484D]" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="rounded-xl border border-red-200/80 bg-white/85 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#475569] leading-relaxed">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-[#E5484D] mt-0.5" />
                          <span>{copy.step2.breakGlassAuditNote}</span>
                        </div>

                        {breakGlassError && (
                          <p className="text-xs font-semibold text-[#E5484D]">
                            {breakGlassError}
                          </p>
                        )}

                        <button
                          type="button"
                          disabled={activatingBreakGlass}
                          onClick={() => void handleActivateBreakGlass()}
                          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5484D] px-5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition focus:outline-none focus:ring-2 focus:ring-[#E5484D] focus:ring-offset-2"
                        >
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                          <span>
                            {activatingBreakGlass
                              ? copy.step2.breakGlassActivating
                              : copy.step2.breakGlassButton}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
      </main>

      {scannerOpen && (
        <PatientQrScannerModal
          onClose={() => setScannerOpen(false)}
          onDetected={(scannedId) => {
            setPatientIdInput(scannedId);
            setPatientIdError(null);
            setScannedBadgeId(scannedId);
            setOtpRequested(false);
            setScannerOpen(false);
          }}
          copy={copy.step2}
        />
      )}
    </div>
  );
}
