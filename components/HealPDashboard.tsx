"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FlaskConical,
  Pill,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Stethoscope,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  DashboardHeader,
  type DashboardTab,
} from "@/components/DashboardHeader";
import {
  downloadHealPCardPng,
  PhysicalHealPCard,
} from "@/components/portal/PhysicalHealPCard";
import { DEMO_PATIENTS, KOLKATA_HOSPITALS } from "@/lib/hospitals";
import { TRANSLATIONS, type Language } from "@/lib/i18n";
import {
  clearPatientSessionAndOnboardingStorage,
  extractPatientProfileFromMemory,
  getCustomPatientsServerSnapshot,
  getCustomPatientsSnapshot,
  hydratePatientProfileFromServer,
  parseCustomPatients,
  removeCustomPatientFromStorage,
  resolvePatientDisplay,
  subscribeCustomPatients,
  upsertCustomPatientInStorage,
  type CustomPatient,
} from "@/lib/patients-store";
import {
  applySourceTagToVisitFields,
  clearDoctorSession,
  DOCTOR_PORTAL_COPY,
  getDoctorSessionServerSnapshot,
  getDoctorSessionSnapshot,
  parseDoctorSession,
  parseMemorySourceTag,
  subscribeDoctorSession,
  type DashboardRole,
} from "@/lib/doctor-session";

const emptySubscribe = () => () => {};
import {
  clearPatientPrivacyForPatient,
  getPatientPrivacyServerSnapshot,
  getPatientPrivacySnapshot,
  isBreakGlassAuditRecord,
  isVisitGroupHidden,
  maskDoctorNames,
  parsePatientPrivacySettings,
  setMaskDoctorNamesForPatient,
  subscribePatientPrivacy,
  toggleHiddenVisitForPatient,
} from "@/lib/patient-privacy";
import {
  detectLiveAllergyClashes,
  extractHealthStory,
  extractPatientTimelineSummary,
  groupVisitHistoryByDate,
  mergeUniqueAllergies,
  mergeUniqueClinicalItems,
  parseClinicalFieldItems,
  parseLabDuplicateMetadata,
  ROLE_UI_COPY,
  type MemoryRecordItem,
  type ParsedLabDuplicateInfo,
} from "@/lib/dashboard-role-ui";

interface DoctorBriefingCard {
  criticalAllergies: string[];
  activeMedicines: string[];
  recentLabTests: string[];
  keyPastVisitsAndContext: string[];
}

interface ClashCheckResult {
  allergyClash: {
    detected: boolean;
    headline: string;
    details: string;
    conflictingAllergy: string;
  };
  duplicateTest: {
    detected: boolean;
    headline: string;
    details: string;
    priorHospitalAndDate: string;
  };
  safeSummary: string;
}

interface AskMemoryResponse {
  query: string;
  answer: string;
  sourceKind: "doctor" | "patient" | "emergency" | null;
  doctorName?: string;
}

interface ApiErrorPayload {
  error: string;
  code?: string;
  requestId?: string | null;
}

interface HealPDashboardProps {
  patientId: string;
  hasGeniffyKey: boolean;
  hasGeminiKey: boolean;
  initialLanguage?: Language;
  initialConsent?: boolean;
  initialRole?: DashboardRole;
  initialEmergency?: boolean;
}

function renderSourceBadge(
  parsed: {
    sourceKind: "doctor" | "patient" | "emergency" | null;
    doctorName?: string;
  },
  roleCopy: (typeof DOCTOR_PORTAL_COPY)["en"]["dashboardRole"],
  extraClassName = "",
  maskDoctorName = false
) {
  if (parsed.sourceKind === "emergency") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-sans text-[11px] font-bold text-[#E5484D] ${extraClassName}`}
      >
        <ShieldAlert className="h-3 w-3 shrink-0" />
        <span>{roleCopy.emergencyAuditBadge}</span>
      </span>
    );
  }
  if (parsed.sourceKind === "doctor") {
    const label = maskDoctorName
      ? roleCopy.verifiedClinicianMasked
      : parsed.doctorName
        ? `${roleCopy.doctorVerifiedBadge} · ${parsed.doctorName}`
        : roleCopy.doctorVerifiedBadge;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-teal-200 bg-[#ECFDF8] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[#00635D] ${extraClassName}`}
      >
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (parsed.sourceKind === "patient") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-slate-300 bg-[#F1F5F9] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[#334155] ${extraClassName}`}
      >
        <Camera className="h-3 w-3 shrink-0" />
        <span>{roleCopy.patientUploadedBadge}</span>
      </span>
    );
  }
  return null;
}

const MAX_OCR_IMAGE_DIMENSION = 1600;
const OCR_JPEG_QUALITY = 0.8;

async function compressPrescriptionImage(file: File): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const largestSide = Math.max(img.width, img.height);
        const scale =
          largestSide > MAX_OCR_IMAGE_DIMENSION
            ? MAX_OCR_IMAGE_DIMENSION / largestSide
            : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }

        // Fill white background for transparent PNGs before exporting JPEG
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "") || "prescription";
            resolve(
              new File([blob], `${baseName}.jpg`, {
                type: "image/jpeg",
                lastModified: Date.now(),
              })
            );
          },
          "image/jpeg",
          OCR_JPEG_QUALITY
        );
      } catch {
        resolve(file);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

const INPUT_CLASS =
  "w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#00635D] focus:outline-none focus:ring-2 focus:ring-[#00635D]/20";

export function HealPDashboard({
  patientId,
  hasGeniffyKey,
  hasGeminiKey,
  initialLanguage = "en",
  initialConsent = false,
  initialRole = "patient",
  initialEmergency = false,
}: HealPDashboardProps) {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const t = TRANSLATIONS[language];
  const roleCopy = DOCTOR_PORTAL_COPY[language].dashboardRole;
  const ui = ROLE_UI_COPY[language];
  const role: DashboardRole = initialRole;
  const isEmergencyMode = role === "doctor" && initialEmergency;

  const rawDoctorSession = useSyncExternalStore(
    subscribeDoctorSession,
    getDoctorSessionSnapshot,
    getDoctorSessionServerSnapshot
  );

  const doctorSession = useMemo(
    () => parseDoctorSession(rawDoctorSession),
    [rawDoctorSession]
  );

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const hasValidEmergencyBreakGlass =
    !isEmergencyMode ||
    Boolean(
      doctorSession?.breakGlass &&
        doctorSession.breakGlass.patientId.toLowerCase() ===
          patientId.toLowerCase()
    );

  const isDoctorAuthorized =
    role !== "doctor" ||
    (isClient && Boolean(doctorSession) && hasValidEmergencyBreakGlass);

  useEffect(() => {
    if (
      role === "doctor" &&
      isClient &&
      (!doctorSession || !hasValidEmergencyBreakGlass)
    ) {
      router.replace(
        `/doctor?patientId=${encodeURIComponent(patientId)}${
          language === "bn" ? "&lang=bn" : ""
        }`
      );
    }
  }, [
    role,
    isClient,
    doctorSession,
    hasValidEmergencyBreakGlass,
    router,
    patientId,
    language,
  ]);

  const rawCustomPatients = useSyncExternalStore(
    subscribeCustomPatients,
    getCustomPatientsSnapshot,
    getCustomPatientsServerSnapshot
  );

  const rawPrivacyStore = useSyncExternalStore(
    subscribePatientPrivacy,
    getPatientPrivacySnapshot,
    getPatientPrivacyServerSnapshot
  );

  const privacySettings = useMemo(
    () => parsePatientPrivacySettings(rawPrivacyStore, patientId),
    [rawPrivacyStore, patientId]
  );

  const maskDoctorNamesForView =
    role === "doctor" && privacySettings.maskDoctorNames;

  function forDoctorDisplay(text: string): string {
    return maskDoctorNamesForView ? maskDoctorNames(text) : text;
  }

  const customPatients = useMemo<CustomPatient[]>(
    () => parseCustomPatients(rawCustomPatients),
    [rawCustomPatients]
  );

  const matchedCustomProfile = useMemo(
    () =>
      customPatients.find(
        (p) => p.id.toLowerCase() === patientId.toLowerCase()
      ) ?? null,
    [customPatients, patientId]
  );

  const [prevHydrationPatientId, setPrevHydrationPatientId] = useState(patientId);
  const [hydratedProfile, setHydratedProfile] = useState<CustomPatient | null>(
    null
  );
  if (prevHydrationPatientId !== patientId) {
    setPrevHydrationPatientId(patientId);
    setHydratedProfile(null);
  }

  const resolvedPatient = useMemo(
    () =>
      resolvePatientDisplay(patientId, customPatients, language, hydratedProfile),
    [patientId, customPatients, language, hydratedProfile]
  );

  const activePatient = {
    id: patientId,
    ...resolvedPatient,
  };

  const [copiedId, setCopiedId] = useState(false);
  const [consentGranted, setConsentGranted] = useState(initialConsent);

  // Role-specific tab state that cleanly resets on role toggle
  const [prevRole, setPrevRole] = useState<DashboardRole>(role);
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    role === "doctor" ? "briefing" : "timeline"
  );
  if (prevRole !== role) {
    setPrevRole(role);
    setActiveTab(role === "doctor" ? "briefing" : "timeline");
  }

  // Feedback banners
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<ApiErrorPayload | null>(null);

  // Shared clinical visit / slip form state
  const [clinicInput, setClinicInput] = useState<string | null>(null);
  const [visitDate, setVisitDate] = useState(() => getTodayIsoDate());
  const [diagnosis, setDiagnosis] = useState("");
  const [medicines, setMedicines] = useState("");
  const [allergies, setAllergies] = useState("");
  const [labTests, setLabTests] = useState("");
  const [advice, setAdvice] = useState("");
  const [allergyOverrideAck, setAllergyOverrideAck] = useState(false);
  const [aiDraftBanner, setAiDraftBanner] = useState(false);
  const [parsingPhoto, setParsingPhoto] = useState(false);
  const [savingVisit, setSavingVisit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Doctor briefing & clash state
  const [reasonForVisit, setReasonForVisit] = useState(
    resolvedPatient.defaultReason
  );
  const [generatingBriefing, setGeneratingBriefing] = useState(false);
  const [briefingCard, setBriefingCard] = useState<DoctorBriefingCard | null>(
    null
  );
  const [recalledRawMemory, setRecalledRawMemory] = useState<string | null>(null);

  const [itemToCheck, setItemToCheck] = useState("");
  const [checkingClash, setCheckingClash] = useState(false);
  const [clashResult, setClashResult] = useState<ClashCheckResult | null>(null);

  const [askMemoryQuery, setAskMemoryQuery] = useState("");
  const [askingMemory, setAskingMemory] = useState(false);
  const [askMemoryResult, setAskMemoryResult] =
    useState<AskMemoryResponse | null>(null);

  // Patient care plan TTS state
  const [isSpeakingCarePlan, setIsSpeakingCarePlan] = useState(false);

  // Patient & Doctor memory timeline state
  const [loadingMemory, setLoadingMemory] = useState(false);
  const [completeHistory, setCompleteHistory] = useState<string | null>(null);
  const [memoryRecords, setMemoryRecords] = useState<MemoryRecordItem[]>([]);

  // Immediate optimistic post-save sync state scoped per patientId
  const [prevPatientId, setPrevPatientId] = useState(patientId);
  const [optimisticAllergies, setOptimisticAllergies] = useState<string[]>([]);
  const [optimisticMedicines, setOptimisticMedicines] = useState<string[]>([]);
  const [optimisticCorrectionNotes, setOptimisticCorrectionNotes] = useState<
    string[]
  >([]);
  const [optimisticSnapshot, setOptimisticSnapshot] = useState<{
    diagnosis?: string;
    labTests?: string;
    visitDate?: string;
    hospitalName?: string;
    advice?: string;
  } | null>(null);
  if (prevPatientId !== patientId) {
    setPrevPatientId(patientId);
    setOptimisticAllergies([]);
    setOptimisticMedicines([]);
    setOptimisticCorrectionNotes([]);
    setOptimisticSnapshot(null);
    setAskMemoryQuery("");
    setAskMemoryResult(null);
  }

  const speechSupported = isClient && "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [language, patientId, role, activeTab]);

  // Patient-only medicine correction & Forget Me state
  const [correctionMemoryId, setCorrectionMemoryId] = useState("");
  const [updatedMedicineText, setUpdatedMedicineText] = useState("");
  const [applyingCorrection, setApplyingCorrection] = useState(false);
  const [showForgetModal, setShowForgetModal] = useState(false);
  const [forgetting, setForgetting] = useState(false);

  const effectiveDoctorClinic = clinicInput ?? (doctorSession?.clinic || "");

  function clearAlerts() {
    setStatusBanner(null);
    setErrorBanner(null);
  }

  async function extractApiError(
    res: Response,
    fallback: string
  ): Promise<ApiErrorPayload> {
    try {
      const data = (await res.json()) as Partial<ApiErrorPayload>;
      return {
        error: data.error || fallback,
        code: data.code,
        requestId: data.requestId ?? null,
      };
    } catch {
      return { error: fallback };
    }
  }

  async function loadPatientMemory(targetPatientId = activePatient.id) {
    setLoadingMemory(true);
    try {
      const res = await fetch(
        `/api/memory?patientId=${encodeURIComponent(targetPatientId)}`,
        { method: "GET" }
      );

      if (!res.ok) {
        setErrorBanner(
          await extractApiError(res, "Failed to load patient history.")
        );
        return;
      }

      const data = (await res.json()) as {
        completeHistory: string;
        records: MemoryRecordItem[];
      };

      setCompleteHistory(data.completeHistory);
      setMemoryRecords(data.records ?? []);

      const isDemo = DEMO_PATIENTS.some(
        (d) => d.id.toLowerCase() === targetPatientId.toLowerCase()
      );
      if (!isDemo) {
        const memoryProfile = extractPatientProfileFromMemory(targetPatientId, [
          ...(data.records ?? []).map((r) => r.text),
          data.completeHistory,
        ]);
        if (memoryProfile) {
          setHydratedProfile(memoryProfile);
          upsertCustomPatientInStorage(memoryProfile);
        }
      }
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error ? err.message : "Network error loading memory.",
      });
    } finally {
      setLoadingMemory(false);
    }
  }

  async function runBriefingFetch(
    targetPatientId: string,
    targetClinic: string,
    targetReason: string,
    targetLanguage: Language,
    privacyOverride?: {
      hiddenRecordIds?: number[];
      maskDoctorNames?: boolean;
    }
  ) {
    setGeneratingBriefing(true);
    try {
      const hiddenRecordIds =
        privacyOverride?.hiddenRecordIds ??
        (role === "doctor" && !isEmergencyMode
          ? privacySettings.hiddenRecordIds
          : []);
      const maskDoctorNames =
        privacyOverride?.maskDoctorNames ?? privacySettings.maskDoctorNames;

      const res = await fetch("/api/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: targetPatientId,
          currentHospital: targetClinic,
          reasonForVisit: targetReason,
          language: targetLanguage,
          hiddenRecordIds,
          maskDoctorNames,
        }),
      });

      if (!res.ok) {
        setErrorBanner(
          await extractApiError(res, "Failed to generate 30-second briefing.")
        );
        return;
      }

      const data = (await res.json()) as {
        recalledMemory: string;
        card: DoctorBriefingCard;
      };

      setRecalledRawMemory(data.recalledMemory);
      setBriefingCard(data.card);
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error
            ? err.message
            : "Network error generating briefing.",
      });
    } finally {
      setGeneratingBriefing(false);
    }
  }

  // Initial load for Patient View timeline & Doctor View 30-sec briefing + full history
  useEffect(() => {
    if (!isDoctorAuthorized) return;
    let cancelled = false;
    async function initLoad() {
      const isDemo = DEMO_PATIENTS.some(
        (d) => d.id.toLowerCase() === patientId.toLowerCase()
      );
      const needsProfileHydration =
        !isDemo &&
        (!matchedCustomProfile?.name || !matchedCustomProfile?.ageGender);

      await Promise.all([
        loadPatientMemory(patientId),
        needsProfileHydration
          ? hydratePatientProfileFromServer(patientId).then((profile) => {
              if (!cancelled && profile) {
                setHydratedProfile(profile);
              }
            })
          : Promise.resolve(),
      ]);

      if (!cancelled && role === "doctor") {
        await runBriefingFetch(
          patientId,
          doctorSession?.clinic || "Primary Clinic",
          resolvedPatient.defaultReason,
          language,
          {
            hiddenRecordIds: isEmergencyMode
              ? []
              : privacySettings.hiddenRecordIds,
            maskDoctorNames: privacySettings.maskDoctorNames,
          }
        );
      }
    }
    void initLoad();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, role, isDoctorAuthorized]);

  async function handleCopyActiveId() {
    try {
      await navigator.clipboard.writeText(activePatient.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setErrorBanner({ error: "Could not copy HealP ID to clipboard." });
    }
  }

  function handleQuickFillDemoData() {
    clearAlerts();
    setActiveTab(role === "doctor" ? "log_visit" : "upload");
    if (role === "doctor" && !clinicInput) {
      setClinicInput(doctorSession?.clinic || KOLKATA_HOSPITALS[0]);
    }
    setVisitDate("2026-12-16");
    setDiagnosis("Acute Pharyngitis & Type 2 Diabetes follow-up");
    setMedicines("Azithromycin 500mg OD (5 days); Metformin 500mg BD");
    setAllergies("Penicillin (severe anaphylaxis)");
    setLabTests("CBC Blood Test (WBC 11,200/uL, Hb 12.4 g/dL)");
    setAdvice("Avoid oily and spicy food. Follow up: 2026-12-23");
    setAllergyOverrideAck(false);
    setAiDraftBanner(false);
  }

  async function handlePhotoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    clearAlerts();
    setParsingPhoto(true);
    try {
      const compressedFile = await compressPrescriptionImage(file);
      const formData = new FormData();
      formData.append("file", compressedFile);
      formData.append("language", language);

      const res = await fetch("/api/parse-prescription", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        setErrorBanner(
          await extractApiError(res, "Failed to parse prescription photo.")
        );
        return;
      }

      const data = (await res.json()) as {
        extracted: {
          hospitalName?: string;
          visitDate?: string;
          diagnosis?: string;
          medicines?: string;
          allergies?: string;
          labTests?: string;
          advice?: string;
        };
      };

      if (role === "doctor" && data.extracted.hospitalName) {
        setClinicInput(data.extracted.hospitalName);
      }
      if (data.extracted.visitDate) setVisitDate(data.extracted.visitDate);
      if (data.extracted.diagnosis) setDiagnosis(data.extracted.diagnosis);
      if (data.extracted.medicines) {
        setMedicines(data.extracted.medicines);
        setAllergyOverrideAck(false);
      }
      if (data.extracted.allergies) setAllergies(data.extracted.allergies);
      if (data.extracted.labTests) setLabTests(data.extracted.labTests);
      if (data.extracted.advice) setAdvice(data.extracted.advice);

      setAiDraftBanner(true);
    } catch (err) {
      setErrorBanner({
        error: err instanceof Error ? err.message : "Failed to upload photo.",
      });
    } finally {
      setParsingPhoto(false);
    }
  }

  async function handleSaveVisit(e: React.FormEvent) {
    e.preventDefault();
    clearAlerts();

    // Doctors already passed OTP consent at /doctor; patients require active consent
    const effectiveConsent = role === "doctor" ? true : consentGranted;
    if (!effectiveConsent) {
      setErrorBanner({
        error: t.consentRequiredWarning,
        code: "consent_required",
      });
      return;
    }

    const taggedFields = applySourceTagToVisitFields(role, doctorSession, {
      diagnosis,
      medicines,
      allergies,
      labTests,
      advice,
    });

    const facilityName =
      role === "doctor"
        ? effectiveDoctorClinic.trim() || "Clinic OPD"
        : "Patient Uploaded Paper Slip";

    setSavingVisit(true);
    try {
      const res = await fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activePatient.id,
          consent: effectiveConsent,
          hospitalName: facilityName,
          visitDate,
          diagnosis: taggedFields.diagnosis,
          medicines: taggedFields.medicines,
          allergies: taggedFields.allergies,
          labTests: taggedFields.labTests,
          advice: taggedFields.advice,
        }),
      });

      if (!res.ok) {
        setErrorBanner(await extractApiError(res, "Failed to save visit."));
        return;
      }

      const newlySavedAllergies = parseClinicalFieldItems(allergies, "allergy");
      const newlySavedMedicines = parseClinicalFieldItems(medicines, "medicine");
      if (newlySavedAllergies.length > 0) {
        setOptimisticAllergies((prev) =>
          mergeUniqueAllergies(prev, newlySavedAllergies)
        );
      }
      if (newlySavedMedicines.length > 0) {
        setOptimisticMedicines((prev) =>
          mergeUniqueClinicalItems(prev, newlySavedMedicines)
        );
      }
      if (diagnosis.trim() || labTests.trim() || advice.trim()) {
        setOptimisticSnapshot({
          diagnosis: diagnosis.trim() || undefined,
          labTests: labTests.trim() || undefined,
          visitDate: visitDate.trim() || undefined,
          hospitalName: facilityName,
          advice: advice.trim() || undefined,
        });
      }

      setClinicInput(null);
      setVisitDate(getTodayIsoDate());
      setDiagnosis("");
      setMedicines("");
      setAllergies("");
      setLabTests("");
      setAdvice("");
      setAllergyOverrideAck(false);
      setItemToCheck("");
      setClashResult(null);
      setAiDraftBanner(false);
      setStatusBanner(
        `${
          role === "doctor"
            ? ui.doctor.saveVisitSuccess
            : ui.patient.saveSlipSuccess
        } (${activePatient.name})`
      );
      await loadPatientMemory(activePatient.id);
      if (role === "doctor") {
        void runBriefingFetch(
          activePatient.id,
          effectiveDoctorClinic.trim() || "Primary Clinic",
          reasonForVisit,
          language
        );
      }
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error ? err.message : "Network error saving visit.",
      });
    } finally {
      setSavingVisit(false);
    }
  }

  async function handleGenerateBriefing(e: React.FormEvent) {
    e.preventDefault();
    clearAlerts();
    await runBriefingFetch(
      activePatient.id,
      effectiveDoctorClinic,
      reasonForVisit,
      language
    );
  }

  async function runAskMemoryQuery(queryText: string) {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    clearAlerts();
    setAskMemoryQuery(trimmed);
    setAskingMemory(true);
    try {
      const res = await fetch("/api/ask-memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activePatient.id,
          query: trimmed,
          language,
          hiddenRecordIds: isEmergencyMode
            ? []
            : privacySettings.hiddenRecordIds,
          maskDoctorNames: privacySettings.maskDoctorNames,
        }),
      });

      if (!res.ok) {
        setErrorBanner(
          await extractApiError(res, "Failed to query patient memory.")
        );
        return;
      }

      const data = (await res.json()) as AskMemoryResponse;
      setAskMemoryResult(data);
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error
            ? err.message
            : "Network error querying patient memory.",
      });
    } finally {
      setAskingMemory(false);
    }
  }

  function stopCarePlanSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingCarePlan(false);
  }

  function formatDuplicateLabBadge(info: ParsedLabDuplicateInfo): string {
    if (language === "bn") {
      const whenBn =
        info.daysAgo === 0
          ? ui.doctor.doneToday
          : `${info.daysAgo} ${ui.doctor.doneDaysAgoSuffix}`;
      const clinicBn = info.clinicName ? ` (${info.clinicName})` : "";
      return `${whenBn}${clinicBn} — ${ui.doctor.skipRepeatTest}`;
    }

    const whenEn =
      info.daysAgo === 0
        ? ui.doctor.doneToday
        : info.daysAgo === 1
          ? ui.doctor.doneOneDayAgo
          : `${ui.doctor.doneDaysAgoPrefix} ${info.daysAgo} ${ui.doctor.doneDaysAgoSuffix}`;
    const clinicEn = info.clinicName
      ? ` ${ui.doctor.atClinicPrefix} ${info.clinicName}`
      : "";
    return `${whenEn}${clinicEn} — ${ui.doctor.skipRepeatTest}`;
  }

  async function handleCheckClash(e: React.FormEvent) {
    e.preventDefault();
    if (!itemToCheck.trim()) return;

    clearAlerts();
    setCheckingClash(true);
    try {
      const res = await fetch("/api/clash-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activePatient.id,
          currentHospital: effectiveDoctorClinic,
          itemToCheck,
          language,
        }),
      });

      if (!res.ok) {
        setErrorBanner(
          await extractApiError(res, "Failed to check prescription or lab clash.")
        );
        return;
      }

      const data = (await res.json()) as { result: ClashCheckResult };
      setClashResult(data.result);
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error ? err.message : "Network error checking clash.",
      });
    } finally {
      setCheckingClash(false);
    }
  }

  async function handleApplyCorrection(e: React.FormEvent) {
    e.preventDefault();
    clearAlerts();

    if (!consentGranted) {
      setErrorBanner({
        error: t.consentRequiredWarning,
        code: "consent_required",
      });
      return;
    }

    if (!updatedMedicineText.trim()) {
      setErrorBanner({
        error: "Please enter the updated or stopped medicine details.",
        code: "validation_error",
      });
      return;
    }

    setApplyingCorrection(true);
    try {
      const res = await fetch("/api/memory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: activePatient.id,
          consent: consentGranted,
          memoryId: correctionMemoryId.trim() || undefined,
          updatedText: `[Patient-uploaded] ${updatedMedicineText.trim()}`,
        }),
      });

      if (!res.ok) {
        setErrorBanner(
          await extractApiError(res, "Failed to update patient memory.")
        );
        return;
      }

      setOptimisticCorrectionNotes((prev) => [
        ...prev,
        updatedMedicineText.trim(),
      ]);
      setCorrectionMemoryId("");
      setUpdatedMedicineText("");
      setStatusBanner("Record updated.");
      await loadPatientMemory(activePatient.id);
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error ? err.message : "Network error updating memory.",
      });
    } finally {
      setApplyingCorrection(false);
    }
  }

  async function handleConfirmForget() {
    if (role === "doctor") return;
    clearAlerts();
    setForgetting(true);
    try {
      const res = await fetch(
        `/api/memory?patientId=${encodeURIComponent(activePatient.id)}`,
        { method: "DELETE" }
      );

      if (!res.ok && res.status !== 404) {
        setErrorBanner(
          await extractApiError(res, "Failed to erase patient memory.")
        );
        return;
      }

      removeCustomPatientFromStorage(activePatient.id);
      clearPatientPrivacyForPatient(activePatient.id);
      setShowForgetModal(false);
      router.push(language === "bn" ? "/patients?lang=bn" : "/patients");
    } catch (err) {
      setErrorBanner({
        error:
          err instanceof Error ? err.message : "Network error erasing memory.",
      });
    } finally {
      setForgetting(false);
    }
  }

  const visibleMemoryRecords = useMemo(() => {
    if (
      role !== "doctor" ||
      isEmergencyMode ||
      privacySettings.hiddenRecordIds.length === 0
    ) {
      return memoryRecords;
    }
    const hiddenSet = new Set(privacySettings.hiddenRecordIds);
    return memoryRecords.filter(
      (rec) => isBreakGlassAuditRecord(rec.text) || !hiddenSet.has(rec.id)
    );
  }, [role, isEmergencyMode, memoryRecords, privacySettings.hiddenRecordIds]);

  const effectiveCompleteHistoryForRole =
    role === "doctor" &&
    !isEmergencyMode &&
    privacySettings.hiddenRecordIds.length > 0
      ? null
      : completeHistory;

  const timelineSummary = useMemo(
    () =>
      extractPatientTimelineSummary(
        effectiveCompleteHistoryForRole,
        visibleMemoryRecords,
        matchedCustomProfile?.allergies,
        {
          extraAllergies: optimisticAllergies,
          extraMedicines: optimisticMedicines,
          extraNotes: optimisticCorrectionNotes,
        }
      ),
    [
      effectiveCompleteHistoryForRole,
      visibleMemoryRecords,
      matchedCustomProfile,
      optimisticAllergies,
      optimisticMedicines,
      optimisticCorrectionNotes,
    ]
  );

  const mergedDoctorAllergies = useMemo(
    () =>
      mergeUniqueAllergies(
        briefingCard?.criticalAllergies ?? [],
        timelineSummary.allergies
      ),
    [briefingCard, timelineSummary.allergies]
  );

  const mergedDoctorMedicines = useMemo(
    () =>
      mergeUniqueClinicalItems(
        briefingCard?.activeMedicines ?? [],
        timelineSummary.medicines,
        timelineSummary.stoppedMedicines
      ),
    [briefingCard, timelineSummary.medicines, timelineSummary.stoppedMedicines]
  );

  const liveAllergyClashes = useMemo(
    () =>
      role === "doctor"
        ? detectLiveAllergyClashes(medicines, mergedDoctorAllergies)
        : [],
    [role, medicines, mergedDoctorAllergies]
  );

  const healthStory = useMemo(
    () =>
      extractHealthStory(
        effectiveCompleteHistoryForRole,
        visibleMemoryRecords,
        timelineSummary,
        language,
        optimisticSnapshot ?? undefined
      ),
    [
      effectiveCompleteHistoryForRole,
      visibleMemoryRecords,
      timelineSummary,
      language,
      optimisticSnapshot,
    ]
  );

  const groupedVisits = useMemo(() => {
    const groups = groupVisitHistoryByDate(visibleMemoryRecords, language);
    if (role !== "doctor") {
      return groups;
    }
    return groups.filter(
      (visit) =>
        !visit.isBreakGlassAudit &&
        visit.sourceKind !== "emergency" &&
        (isEmergencyMode ||
          !isVisitGroupHidden(privacySettings, visit.groupKey, visit.recordIds))
    );
  }, [visibleMemoryRecords, language, role, isEmergencyMode, privacySettings]);

  function buildCarePlanSpeechText(): string {
    const parts: string[] = [];
    if (healthStory.narrativeParagraph) {
      parts.push(healthStory.narrativeParagraph);
    } else {
      if (healthStory.diagnosis) {
        parts.push(`${ui.patient.storyDiagnosisLabel}: ${healthStory.diagnosis}.`);
      }
      if (healthStory.medicines.length > 0) {
        parts.push(
          `${ui.patient.storyMedicinesLabel}: ${healthStory.medicines.join(", ")}.`
        );
      }
      if (healthStory.labResults) {
        parts.push(`${ui.patient.storyLabsLabel}: ${healthStory.labResults}.`);
      }
      if (healthStory.allergies.length > 0) {
        parts.push(
          `${ui.patient.storyAllergiesLabel}: ${healthStory.allergies.join(", ")}.`
        );
      }
    }

    if (
      healthStory.advice &&
      (!healthStory.narrativeParagraph ||
        !healthStory.narrativeParagraph.includes(healthStory.advice))
    ) {
      parts.push(`${ui.patient.storyAdviceLabel}: ${healthStory.advice}`);
    }

    return parts.join(" ").trim();
  }

  function handleToggleCarePlanSpeech() {
    if (!speechSupported) return;
    if (isSpeakingCarePlan) {
      stopCarePlanSpeech();
      return;
    }

    const speechText = buildCarePlanSpeechText();
    if (!speechText) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(speechText);
    const targetLang = language === "bn" ? "bn-IN" : "en-IN";
    utterance.lang = targetLang;
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(language === "bn" ? "bn" : "en")
      );
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setIsSpeakingCarePlan(false);
    utterance.onerror = () => setIsSpeakingCarePlan(false);

    setIsSpeakingCarePlan(true);
    window.speechSynthesis.speak(utterance);
  }

  function renderHealthStoryCard() {
    if (!healthStory.hasContent) {
      return null;
    }

    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#0F172A]">
            {ui.patient.summaryHeading}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {healthStory.visitDate && (
              <span className="rounded-full border border-teal-200 bg-[#ECFDF8] px-3 py-0.5 text-[11px] font-semibold text-[#00635D]">
                {ui.patient.storyVisitDatePrefix}: {healthStory.visitDate}
              </span>
            )}
            <button
              type="button"
              disabled={!speechSupported}
              onClick={handleToggleCarePlanSpeech}
              title={!speechSupported ? ui.patient.speechUnsupported : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed ${
                isSpeakingCarePlan
                  ? "border-[#E5484D]/40 bg-red-50 text-[#E5484D] hover:bg-red-100/70"
                  : "border-[#00635D]/25 bg-[#ECFDF8] text-[#00635D] hover:bg-teal-100/70"
              }`}
            >
              {isSpeakingCarePlan ? (
                <Square className="h-3 w-3 fill-current shrink-0" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {isSpeakingCarePlan
                  ? ui.patient.stopListening
                  : ui.patient.listenCarePlan}
              </span>
            </button>
          </div>
        </div>

        {/* Calm Natural-Language Narrative Banner */}
        {healthStory.narrativeParagraph && (
          <div className="rounded-xl border border-teal-200/80 bg-[#ECFDF8]/75 p-4">
            <p className="text-sm leading-relaxed text-[#0F172A]">
              {forDoctorDisplay(healthStory.narrativeParagraph)}
            </p>
          </div>
        )}

        {/* 2x2 Structured Visit Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* 1. Condition / Diagnosis */}
          <div className="bg-[#F8FAFB] border border-slate-200/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF8] text-[#00635D]">
                <Stethoscope className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                {ui.patient.storyDiagnosisLabel}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
              {healthStory.diagnosis
                ? forDoctorDisplay(healthStory.diagnosis)
                : ui.patient.storyNotRecorded}
            </p>
          </div>

          {/* 2. Medicines & Doses */}
          <div className="bg-[#F8FAFB] border border-slate-200/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF8] text-[#00635D]">
                <Pill className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                {ui.patient.storyMedicinesLabel}
              </span>
            </div>
            {healthStory.medicines.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {healthStory.medicines.map((med) => (
                  <span
                    key={med}
                    className="inline-flex items-center rounded-full bg-[#ECFDF8] border border-[#00635D]/20 px-2.5 py-0.5 text-xs font-semibold text-[#00635D]"
                  >
                    {forDoctorDisplay(med)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">
                {ui.patient.storyNotRecorded}
              </p>
            )}
          </div>

          {/* 3. Lab Tests & Results */}
          <div className="bg-[#F8FAFB] border border-slate-200/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF8] text-[#00635D]">
                <FlaskConical className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                {ui.patient.storyLabsLabel}
              </span>
            </div>
            <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
              {healthStory.labResults
                ? forDoctorDisplay(healthStory.labResults)
                : ui.patient.storyNotRecorded}
            </p>
          </div>

          {/* 4. Allergies Flagged */}
          <div className="bg-[#F8FAFB] border border-slate-200/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#E5484D]">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E5484D]">
                {ui.patient.storyAllergiesLabel}
              </span>
            </div>
            {healthStory.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {healthStory.allergies.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-bold text-[#E5484D]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">
                {ui.patient.noAllergies}
              </p>
            )}
          </div>
        </div>

        {/* Dedicated Advice & Follow-Up Row */}
        {healthStory.advice && (
          <div className="rounded-xl border border-teal-200/80 bg-[#ECFDF8]/80 p-4 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#00635D] border border-teal-200/70">
                <ClipboardList className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#00635D]">
                {ui.patient.storyAdviceLabel}
              </span>
            </div>
            <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
              {forDoctorDisplay(healthStory.advice)}
            </p>
          </div>
        )}
      </div>
    );
  }

  function renderGroupedVisitHistoryList(
    showEditButton: boolean,
    emptyText: string
  ) {
    if (groupedVisits.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFB] p-6 text-center text-sm text-[#475569]">
          {emptyText}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {groupedVisits.map((visit) => {
          const isHidden =
            role !== "doctor" &&
            !visit.isBreakGlassAudit &&
            isVisitGroupHidden(
              privacySettings,
              visit.groupKey,
              visit.recordIds
            );

          return (
            <div
              key={visit.groupKey}
              className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 transition ${
                isHidden
                  ? "border-slate-300 bg-slate-50/80"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="space-y-2.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#0F172A]">
                    {visit.formattedDate}
                  </span>
                  {visit.hospitalName && (
                    <span className="text-xs font-medium text-[#475569]">
                      · {visit.hospitalName}
                    </span>
                  )}
                  {renderSourceBadge(
                    visit,
                    roleCopy,
                    "",
                    maskDoctorNamesForView
                  )}
                  {isHidden && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                      <EyeOff className="h-3 w-3 shrink-0" />
                      <span>{ui.patient.hiddenVisitNote}</span>
                    </span>
                  )}
                </div>

                {visit.diagnosis && (
                  <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                    {forDoctorDisplay(visit.diagnosis)}
                  </p>
                )}

                {visit.medicines.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {visit.medicines.map((med) => (
                      <span
                        key={med}
                        className="inline-flex items-center rounded-full bg-[#ECFDF8] border border-[#00635D]/20 px-2.5 py-0.5 text-xs font-semibold text-[#00635D]"
                      >
                        {forDoctorDisplay(med)}
                      </span>
                    ))}
                  </div>
                )}

                {visit.labResults && (
                  <p className="text-xs text-[#475569] leading-relaxed">
                    <span className="font-semibold text-[#0F172A]">
                      {ui.patient.storyLabsLabel}:
                    </span>{" "}
                    {forDoctorDisplay(visit.labResults)}
                  </p>
                )}

                {visit.advice && (
                  <div className="rounded-lg border border-teal-200/70 bg-[#ECFDF8]/70 px-3 py-2 text-xs text-[#0F172A] leading-relaxed">
                    <span className="font-semibold text-[#00635D]">
                      {ui.patient.storyAdviceLabel}:
                    </span>{" "}
                    {forDoctorDisplay(visit.advice)}
                  </div>
                )}

                {visit.allergies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {visit.allergies.map((allergy) => (
                      <span
                        key={allergy}
                        className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-bold text-[#E5484D]"
                      >
                        {forDoctorDisplay(allergy)}
                      </span>
                    ))}
                  </div>
                )}

                {!visit.diagnosis &&
                  visit.medicines.length === 0 &&
                  !visit.labResults &&
                  visit.extraNotes.length > 0 && (
                    <p className="text-sm text-[#0F172A] leading-relaxed">
                      {forDoctorDisplay(visit.extraNotes.join(" · "))}
                    </p>
                  )}
              </div>

              {showEditButton && (
                <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0">
                  {visit.isBreakGlassAudit ||
                  visit.sourceKind === "emergency" ? (
                    <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#64748B]">
                      {ui.patient.immutableAudit}
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectionMemoryId(String(visit.primaryRecordId));
                          setUpdatedMedicineText(visit.editSummaryText);
                        }}
                        className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-100"
                      >
                        {ui.patient.editInForm}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleHiddenVisitForPatient(
                            activePatient.id,
                            visit.groupKey,
                            visit.recordIds
                          )
                        }
                        aria-pressed={isHidden}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          isHidden
                            ? "border-[#00635D]/35 bg-[#ECFDF8] text-[#00635D] hover:bg-teal-100/70"
                            : "border-slate-300 bg-white text-[#475569] hover:border-slate-400 hover:text-[#0F172A]"
                        }`}
                      >
                        {isHidden ? (
                          <EyeOff className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>
                          {isHidden
                            ? ui.patient.hiddenFromDoctors
                            : ui.patient.hideFromDoctors}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  function renderAllergyAndMedicineSummaryCards(
    allergiesList: string[],
    medicinesList: string[],
    options?: {
      allergiesHeading?: string;
      medicinesHeading?: string;
      emptyAllergiesText?: string;
      emptyMedicinesText?: string;
    }
  ) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-red-200 bg-white p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              {options?.allergiesHeading ?? ui.patient.knownAllergiesTitle}
            </span>
          </div>
          {allergiesList.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {allergiesList.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-[#E5484D]"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#475569]">
              {options?.emptyAllergiesText ?? ui.patient.noAllergies}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#00635D]/20 bg-white p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#00635D]">
            {options?.medicinesHeading ?? ui.patient.activeMedsTitle}
          </div>
          {medicinesList.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {medicinesList.map((med) => (
                <span
                  key={med}
                  className="inline-flex items-center rounded-full bg-[#ECFDF8] border border-[#00635D]/20 px-3 py-1 text-xs font-semibold text-[#00635D]"
                >
                  {med}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#475569]">
              {options?.emptyMedicinesText ?? ui.patient.noActiveMeds}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!isDoctorAuthorized) {
    return (
      <div className="min-h-screen bg-[#F8FAFB] text-[#0F172A] flex items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#00635D] border-t-transparent" />
          <p className="text-sm font-medium text-[#0F172A]">
            {language === "bn"
              ? "ক্লিনিশিয়ান সেশন যাচাই হচ্ছে..."
              : "Verifying clinician session..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#F8FAFB] text-[#0F172A] flex flex-col">
      {/* Subtle 220px Top Vertical Backdrop for Frosted Glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[220px] bg-gradient-to-b from-[#ECFDF8] to-[#F8FAFB]"
      />

      {/* 3-Tier Frosted-Glass Navigation */}
      <DashboardHeader
        language={language}
        onLanguageChange={(nextLang) => {
          stopCarePlanSpeech();
          setLanguage(nextLang);
        }}
        role={role}
        isEmergencyMode={isEmergencyMode}
        doctorSession={doctorSession}
        patientId={activePatient.id}
        patientName={activePatient.name}
        patientAgeGender={activePatient.ageGender}
        copiedId={copiedId}
        onCopyId={() => void handleCopyActiveId()}
        consentGranted={consentGranted}
        onConsentToggle={() => {
          const next = !consentGranted;
          setConsentGranted(next);
          if (next && errorBanner?.code === "consent_required") {
            setErrorBanner(null);
          }
        }}
        consentFullText={t.consentLabel}
        hasHealthMemoryReady={hasGeniffyKey}
        hasClinicalAssistantReady={hasGeminiKey}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          clearAlerts();
          stopCarePlanSpeech();
          setActiveTab(tab);
          if (tab === "timeline" || tab === "history") {
            void loadPatientMemory(activePatient.id);
          }
        }}
        onQuickFillDemo={handleQuickFillDemoData}
        onDoctorSignOut={() => {
          clearDoctorSession();
          router.replace(language === "bn" ? "/doctor?lang=bn" : "/doctor");
        }}
        onPatientSignOut={() => {
          clearPatientSessionAndOnboardingStorage();
          window.location.assign(
            language === "bn" ? "/patients?lang=bn" : "/patients"
          );
        }}
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-2 pb-24 md:pb-10 sm:px-6 lg:px-8 space-y-5">
        {/* Global Status / Error Alerts */}
        {statusBanner && (
          <div className="rounded-xl border border-teal-200 bg-[#ECFDF8] px-4 py-3 text-sm font-semibold text-[#00635D] flex items-center justify-between gap-3">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-xs font-bold underline"
            >
              {t.common.dismiss}
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#E5484D] space-y-1">
            <div className="flex items-center justify-between gap-3">
              <strong className="font-bold">
                {t.common.errorPrefix}: {errorBanner.error}
              </strong>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-xs font-bold underline"
              >
                {t.common.dismiss}
              </button>
            </div>
            {(errorBanner.code || errorBanner.requestId) && (
              <p className="text-xs font-mono text-[#E5484D]/80">
                {errorBanner.code ? `code=${errorBanner.code}` : ""}{" "}
                {errorBanner.requestId
                  ? `X-Request-ID=${errorBanner.requestId}`
                  : ""}
              </p>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${role}-${activeTab}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
          >
            {/* ==================== PATIENT VIEW ==================== */}
            {role !== "doctor" && (
              <>
                {/* PATIENT TAB 1: MY HEALTH TIMELINE */}
                {activeTab === "timeline" && (
                  <div className="space-y-6">
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-[#0F172A]">
                            {ui.patient.timelineTitle}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">
                            {ui.patient.timelineSubtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={loadingMemory}
                          onClick={() => void loadPatientMemory(activePatient.id)}
                          className="self-start inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${
                              loadingMemory ? "animate-spin" : ""
                            }`}
                          />
                          <span>
                            {loadingMemory
                              ? ui.patient.loadingTimeline
                              : ui.patient.refreshTimeline}
                          </span>
                        </button>
                      </div>

                      {/* Plain-Language Summary Cards: Known Allergies & Active Medicines */}
                      {renderAllergyAndMedicineSummaryCards(
                        timelineSummary.allergies,
                        timelineSummary.medicines
                      )}

                      {/* Structured Your Health Story */}
                      {renderHealthStoryCard()}

                      {/* Chronological Visit History Grouped by Visit Date */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                          {ui.patient.visitHistoryTitle} (
                          {groupedVisits.length})
                        </h3>

                        {renderGroupedVisitHistoryList(true, ui.patient.noVisitsYet)}
                      </div>

                      {/* Optional Medicine Stop / Update Form */}
                      <form
                        onSubmit={handleApplyCorrection}
                        className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-4 space-y-3"
                      >
                        <div>
                          <h3 className="text-sm font-bold text-[#0F172A]">
                            {ui.patient.updateMedTitle}
                          </h3>
                          <p className="text-xs text-[#475569] mt-0.5">
                            {ui.patient.updateMedSubtitle}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <div className="sm:col-span-9">
                            <input
                              type="text"
                              value={updatedMedicineText}
                              onChange={(e) =>
                                setUpdatedMedicineText(e.target.value)
                              }
                              placeholder={t.tab3.updatedTextPlaceholder}
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <button
                              type="submit"
                              disabled={applyingCorrection}
                              className="w-full min-h-[44px] rounded-xl bg-[#00635D] px-4 text-xs font-semibold text-white hover:bg-[#004D48] disabled:opacity-50"
                            >
                              {applyingCorrection
                                ? t.tab3.applyingCorrection
                                : t.tab3.applyCorrectionButton}
                            </button>
                          </div>
                        </div>
                      </form>
                    </section>
                  </div>
                )}

                {/* PATIENT TAB 2: UPLOAD PAPER SLIP (No hospital dropdown or doctor fields) */}
                {activeTab === "upload" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-6">
                    <div>
                      <h2 className="text-lg font-bold text-[#0F172A]">
                        {ui.patient.uploadTitle}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">
                        {ui.patient.uploadSubtitle}
                      </p>
                    </div>

                    {/* Photo Upload Scanner */}
                    <div className="rounded-2xl border border-dashed border-teal-300 bg-[#ECFDF8]/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-[#00635D] flex items-center gap-2">
                          <Camera className="h-4 w-4 shrink-0" />
                          <span>{ui.patient.uploadScanBoxTitle}</span>
                        </div>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          {ui.patient.uploadScanBoxHint}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoSelected}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={parsingPhoto}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#00635D] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>
                            {parsingPhoto
                              ? ui.patient.uploadingScan
                              : ui.patient.uploadScanButton}
                          </span>
                        </button>
                      </div>
                    </div>

                    {aiDraftBanner && (
                      <div className="rounded-xl border border-teal-200 bg-[#ECFDF8] px-4 py-2.5 text-xs font-semibold text-[#00635D]">
                        {ui.patient.uploadDraftNotice}
                      </div>
                    )}

                    <form onSubmit={handleSaveVisit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="patient-slip-date"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.patient.dateLabel}
                          </label>
                          <input
                            id="patient-slip-date"
                            type="date"
                            value={visitDate}
                            onChange={(e) => setVisitDate(e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="patient-slip-notes"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.patient.notesLabel}
                          </label>
                          <input
                            id="patient-slip-notes"
                            type="text"
                            value={diagnosis}
                            onChange={(e) => setDiagnosis(e.target.value)}
                            placeholder={ui.patient.notesPlaceholder}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="patient-slip-meds"
                          className="block text-sm font-semibold text-[#0F172A]"
                        >
                          {ui.patient.medsLabel}
                        </label>
                        <textarea
                          id="patient-slip-meds"
                          rows={2}
                          value={medicines}
                          onChange={(e) => setMedicines(e.target.value)}
                          placeholder={ui.patient.medsPlaceholder}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#00635D] focus:outline-none focus:ring-2 focus:ring-[#00635D]/20"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="patient-slip-allergies"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.patient.allergiesLabel}
                          </label>
                          <input
                            id="patient-slip-allergies"
                            type="text"
                            value={allergies}
                            onChange={(e) => setAllergies(e.target.value)}
                            placeholder={ui.patient.allergiesPlaceholder}
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="patient-slip-labs"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.patient.labsLabel}
                          </label>
                          <input
                            id="patient-slip-labs"
                            type="text"
                            value={labTests}
                            onChange={(e) => setLabTests(e.target.value)}
                            placeholder={ui.patient.labsPlaceholder}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="patient-slip-advice"
                          className="block text-sm font-semibold text-[#0F172A]"
                        >
                          {ui.patient.adviceLabel}
                        </label>
                        <input
                          id="patient-slip-advice"
                          type="text"
                          value={advice}
                          onChange={(e) => setAdvice(e.target.value)}
                          placeholder={ui.patient.advicePlaceholder}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={savingVisit}
                          className="min-h-[48px] w-full sm:w-auto rounded-xl bg-[#00635D] px-6 text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50"
                        >
                          {savingVisit
                            ? ui.patient.savingSlip
                            : ui.patient.saveSlipButton}
                        </button>
                      </div>
                    </form>
                  </section>
                )}

                {/* PATIENT TAB 3: MY ID & PRIVACY */}
                {activeTab === "id_privacy" && (
                  <div className="space-y-6">
                    {/* Physical HealP ID Card */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                      <div>
                        <h2 className="text-lg font-bold text-[#0F172A]">
                          {ui.patient.idCardSectionTitle}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">
                          {ui.patient.idCardSectionSubtitle}
                        </p>
                      </div>

                      <div className="max-w-[520px] space-y-4">
                        <PhysicalHealPCard
                          patientName={activePatient.name}
                          healPId={activePatient.id}
                          badgeLabel={ui.patient.cardBadgeLabel}
                          copyLabel={ui.patient.copyId}
                          copiedLabel={ui.patient.copied}
                          footerLine={ui.patient.cardFooterLine}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            downloadHealPCardPng({
                              patientName: activePatient.name,
                              healPId: activePatient.id,
                              badgeLabel: ui.patient.cardBadgeLabel,
                              footerLine: ui.patient.cardFooterLine,
                            })
                          }
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                        >
                          <Download className="h-4 w-4 text-[#00635D]" />
                          <span>{ui.patient.saveIdCard}</span>
                        </button>
                      </div>
                    </section>

                    {/* Consent Status */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                        <ShieldCheck className="h-4 w-4 text-[#00635D]" />
                        <span>{ui.patient.privacyConsentTitle}</span>
                      </div>

                      <label className="flex items-start gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-xs sm:text-sm font-medium text-[#065F46] leading-relaxed cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentGranted}
                          onChange={(e) => setConsentGranted(e.target.checked)}
                          className="mt-0.5 h-5 w-5 shrink-0 rounded border-emerald-400 text-[#00635D] focus:ring-[#00635D]"
                        />
                        <span>{ui.patient.privacyConsentToggle}</span>
                      </label>

                      <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-4 space-y-2">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#00635D] flex items-center gap-1.5">
                          <EyeOff className="h-3.5 w-3.5 shrink-0" />
                          <span>{ui.patient.maskDoctorTitle}</span>
                        </div>
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={privacySettings.maskDoctorNames}
                            onChange={(e) =>
                              setMaskDoctorNamesForPatient(
                                activePatient.id,
                                e.target.checked
                              )
                            }
                            className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-[#00635D] focus:ring-[#00635D]"
                          />
                          <div className="space-y-1">
                            <span className="block text-xs sm:text-sm font-semibold text-[#0F172A]">
                              {ui.patient.maskDoctorLabel}
                            </span>
                            <span className="block text-xs text-[#475569] leading-relaxed">
                              {ui.patient.maskDoctorHelper}
                            </span>
                          </div>
                        </label>
                      </div>
                    </section>

                    {/* Erase My Medical Memory */}
                    <section className="rounded-2xl border border-red-200 bg-red-50/70 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-[#E5484D]">
                          {ui.patient.eraseTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">
                          {ui.patient.eraseSubtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowForgetModal(true)}
                        className="shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E5484D] px-5 text-sm font-semibold text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>{ui.patient.eraseButton}</span>
                      </button>
                    </section>
                  </div>
                )}
              </>
            )}

            {/* ==================== DOCTOR VIEW ==================== */}
            {role === "doctor" && isEmergencyMode && (
              <div className="space-y-6 mt-4">
                {/* Prominent Red/Amber EMERGENCY BREAK-GLASS SESSION Banner */}
                <div className="rounded-2xl border-2 border-[#E5484D] bg-amber-50/90 p-5 sm:p-6 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#E5484D]">
                      <ShieldAlert className="h-5 w-5 shrink-0" />
                      <span>{ui.doctor.emergencyBannerTitle}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5484D]/35 bg-white px-3 py-1 text-[11px] font-bold text-[#E5484D]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{ui.doctor.emergencyAuditLoggedTag}</span>
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-medium text-[#0F172A] leading-relaxed">
                    {ui.doctor.emergencyBannerSubtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {doctorSession?.breakGlass?.reason && (
                      <span className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-[#0F172A]">
                        {ui.doctor.emergencyReasonPrefix}:{" "}
                        {doctorSession.breakGlass.reason}
                      </span>
                    )}
                    <span className="text-[#475569] font-medium">
                      {ui.doctor.emergencyRestrictedNote}
                    </span>
                  </div>
                </div>

                {/* Restricted ER View: ONLY Severe Allergies, Active Medications, Critical Conditions / Recent Labs */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                  {/* 1. Severe Allergies */}
                  <div className="rounded-xl border-2 border-[#E5484D]/75 bg-white p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{ui.doctor.severeAllergiesTitle}</span>
                    </div>
                    {mergedDoctorAllergies.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {mergedDoctorAllergies.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-[#E5484D]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-[#475569]">
                        {ui.doctor.noSevereAllergies}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 2. Active Medications */}
                    <div className="rounded-xl border border-[#00635D]/20 bg-white p-4 space-y-2.5">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#00635D]">
                        {ui.doctor.activeMedsTitle}
                      </h3>
                      {mergedDoctorMedicines.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {mergedDoctorMedicines.map((item) => (
                            <span
                              key={item}
                              className="inline-flex items-center rounded-full bg-[#ECFDF8] border border-[#00635D]/20 px-3 py-1 text-xs font-semibold text-[#00635D]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#475569]">
                          {ui.patient.noActiveMeds}
                        </p>
                      )}
                    </div>

                    {/* 3. Critical Conditions / Recent Labs */}
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-4 space-y-2.5">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                        {ui.doctor.emergencyCriticalLabel}
                      </h3>
                      {healthStory.diagnosis && (
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A]">
                          {forDoctorDisplay(healthStory.diagnosis)}
                        </div>
                      )}
                      {briefingCard && briefingCard.recentLabTests.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-1 text-sm font-medium text-[#0F172A]">
                          {briefingCard.recentLabTests.map((item, idx) => (
                            <li key={idx}>{forDoctorDisplay(item)}</li>
                          ))}
                        </ul>
                      ) : healthStory.labResults ? (
                        <p className="text-sm font-medium text-[#0F172A]">
                          {forDoctorDisplay(healthStory.labResults)}
                        </p>
                      ) : !healthStory.diagnosis ? (
                        <p className="text-xs text-[#475569]">
                          {t.common.noneRecorded}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </section>
              </div>
            )}

            {role === "doctor" && !isEmergencyMode && (
              <>
                {/* DOCTOR TAB 1: 30-SEC BRIEFING */}
                {activeTab === "briefing" && (
                  <div className="space-y-6">
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-[#0F172A]">
                            {ui.doctor.briefingTitle}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                            {ui.doctor.briefingSubtitle}
                          </p>
                        </div>
                      </div>

                      {/* Optional Reason for Today's Visit Refresh Bar */}
                      <form
                        onSubmit={handleGenerateBriefing}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-xl border border-slate-200 bg-[#F8FAFB] p-3.5"
                      >
                        <div className="sm:col-span-4 space-y-1">
                          <label
                            htmlFor="doc-briefing-clinic"
                            className="block text-xs font-semibold text-[#475569]"
                          >
                            {ui.doctor.clinicFieldLabel}
                          </label>
                          <input
                            id="doc-briefing-clinic"
                            type="text"
                            value={effectiveDoctorClinic}
                            onChange={(e) => setClinicInput(e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="sm:col-span-5 space-y-1">
                          <label
                            htmlFor="doc-briefing-reason"
                            className="block text-xs font-semibold text-[#475569]"
                          >
                            {ui.doctor.reasonFieldLabel}
                          </label>
                          <input
                            id="doc-briefing-reason"
                            type="text"
                            value={reasonForVisit}
                            onChange={(e) => setReasonForVisit(e.target.value)}
                            placeholder={ui.doctor.reasonPlaceholder}
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="sm:col-span-3 flex items-end">
                          <button
                            type="submit"
                            disabled={generatingBriefing}
                            className="w-full min-h-[44px] rounded-xl bg-[#00635D] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50"
                          >
                            {generatingBriefing
                              ? ui.doctor.generatingBriefing
                              : ui.doctor.refreshBriefing}
                          </button>
                        </div>
                      </form>

                      {/* Ask Patient Memory Quick-Query Bar */}
                      <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-3.5 sm:p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[#00635D] flex items-center gap-1.5">
                            <Search className="h-3.5 w-3.5 shrink-0" />
                            <span>{ui.doctor.askMemoryTitle}</span>
                          </span>
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void runAskMemoryQuery(askMemoryQuery);
                          }}
                          className="flex flex-col sm:flex-row gap-2.5"
                        >
                          <input
                            type="text"
                            value={askMemoryQuery}
                            onChange={(e) => setAskMemoryQuery(e.target.value)}
                            placeholder={ui.doctor.askMemoryPlaceholder}
                            className={`${INPUT_CLASS} flex-1`}
                          />
                          <button
                            type="submit"
                            disabled={askingMemory || !askMemoryQuery.trim()}
                            className="min-h-[44px] rounded-xl bg-[#00635D] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50 whitespace-nowrap"
                          >
                            {askingMemory
                              ? ui.doctor.askMemorySearching
                              : ui.doctor.askMemoryButton}
                          </button>
                        </form>

                        <div className="flex flex-wrap gap-2">
                          {ui.doctor.askMemoryPrompts.map((promptChip) => (
                            <button
                              key={promptChip}
                              type="button"
                              disabled={askingMemory}
                              onClick={() => void runAskMemoryQuery(promptChip)}
                              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#00635D]/40 hover:bg-[#ECFDF8] hover:text-[#00635D] transition disabled:opacity-50"
                            >
                              {promptChip}
                            </button>
                          ))}
                        </div>

                        {askMemoryResult && (
                          <div className="rounded-xl border border-teal-200 bg-white p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#00635D]">
                                {ui.doctor.askMemoryAnswerLabel}
                              </span>
                              {renderSourceBadge(
                                {
                                  sourceKind: askMemoryResult.sourceKind,
                                  doctorName: askMemoryResult.doctorName,
                                },
                                roleCopy,
                                "",
                                maskDoctorNamesForView
                              )}
                            </div>
                            <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
                              {forDoctorDisplay(askMemoryResult.answer)}
                            </p>
                          </div>
                        )}
                      </div>

                      {generatingBriefing && !briefingCard && (
                        <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-6 text-center text-sm font-medium text-[#475569]">
                          {ui.doctor.generatingBriefing}
                        </div>
                      )}

                      {(briefingCard ||
                        mergedDoctorAllergies.length > 0 ||
                        mergedDoctorMedicines.length > 0) && (
                        <div className="space-y-4">
                          {/* SEVERE ALLERGIES PINNED AT TOP IN CORAL #E5484D */}
                          <div className="rounded-xl border-2 border-[#E5484D]/70 bg-white p-4 space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
                              <AlertTriangle className="h-4 w-4 shrink-0" />
                              <span>{ui.doctor.severeAllergiesTitle}</span>
                            </div>
                            {mergedDoctorAllergies.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {mergedDoctorAllergies.map((item) => (
                                  <span
                                    key={item}
                                    className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-[#E5484D]"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm font-medium text-[#475569]">
                                {ui.doctor.noSevereAllergies}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Active Medications */}
                            <div className="rounded-xl border border-[#00635D]/20 bg-white p-4 space-y-2.5">
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#00635D]">
                                {ui.doctor.activeMedsTitle}
                              </h3>
                              {mergedDoctorMedicines.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                  {mergedDoctorMedicines.map((item) => (
                                    <span
                                      key={item}
                                      className="inline-flex items-center rounded-full bg-[#ECFDF8] border border-[#00635D]/20 px-3 py-1 text-xs font-semibold text-[#00635D]"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-[#475569]">
                                  {ui.patient.noActiveMeds}
                                </p>
                              )}
                            </div>

                            {/* Recent Lab Results */}
                            <div className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-4 space-y-2">
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                                {ui.doctor.recentLabsTitle}
                              </h3>
                              {briefingCard &&
                              briefingCard.recentLabTests.length > 0 ? (
                                <ul className="list-disc pl-5 space-y-2 text-sm font-medium text-[#0F172A]">
                                  {briefingCard.recentLabTests.map(
                                    (item, idx) => {
                                      const labMeta = parseLabDuplicateMetadata(
                                        item,
                                        memoryRecords
                                      );
                                      return (
                                        <li key={idx} className="space-y-1">
                                          <div>{forDoctorDisplay(item)}</div>
                                          {labMeta && (
                                            <span className="inline-flex items-center rounded-full bg-[#ECFDF8] border border-[#00635D]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#00635D]">
                                              {formatDuplicateLabBadge(labMeta)}
                                            </span>
                                          )}
                                        </li>
                                      );
                                    }
                                  )}
                                </ul>
                              ) : (
                                <p className="text-xs text-[#475569]">
                                  {t.common.noneRecorded}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Key Past Visits & Context */}
                          {briefingCard && (
                            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                                {ui.doctor.pastContextTitle}
                              </h3>
                              <ul className="list-disc pl-5 space-y-1.5 text-sm font-medium text-[#0F172A]">
                                {briefingCard.keyPastVisitsAndContext.map(
                                  (item, idx) => {
                                    const parsed = parseMemorySourceTag(item);
                                    return (
                                      <li key={idx} className="space-y-1">
                                        <span>
                                          {forDoctorDisplay(parsed.displayText)}
                                        </span>
                                        {renderSourceBadge(
                                          parsed,
                                          roleCopy,
                                          "ml-2",
                                          maskDoctorNamesForView
                                        )}
                                      </li>
                                    );
                                  }
                                )}
                              </ul>
                            </div>
                          )}

                          {recalledRawMemory && (
                            <details className="rounded-xl border border-slate-200 bg-[#F8FAFB] p-3 text-xs">
                              <summary className="cursor-pointer font-semibold text-[#475569]">
                                {t.tab2.rawRecallHeading}
                              </summary>
                              <pre className="mt-2 whitespace-pre-wrap font-mono text-[11px] text-[#0F172A]">
                                {forDoctorDisplay(
                                  parseMemorySourceTag(recalledRawMemory)
                                    .displayText
                                )}
                              </pre>
                            </details>
                          )}
                        </div>
                      )}
                    </section>
                  </div>
                )}

                {/* DOCTOR TAB 2: LOG CLINICAL VISIT + LIVE CLASH CHECK */}
                {activeTab === "log_visit" && (
                  <div className="space-y-6">
                    {/* Live Allergy Clash & Duplicate Test Check right before saving */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                      <div>
                        <h2 className="text-base font-bold text-[#0F172A]">
                          {ui.doctor.clashCheckTitle}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                          {ui.doctor.clashCheckSubtitle}
                        </p>
                      </div>

                      <form
                        onSubmit={handleCheckClash}
                        className="flex flex-col sm:flex-row gap-3"
                      >
                        <input
                          type="text"
                          value={itemToCheck}
                          onChange={(e) => setItemToCheck(e.target.value)}
                          placeholder={ui.doctor.clashInputPlaceholder}
                          className={`${INPUT_CLASS} flex-1`}
                        />
                        <button
                          type="submit"
                          disabled={checkingClash}
                          className="min-h-[44px] rounded-xl bg-[#00635D] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50 whitespace-nowrap"
                        >
                          {checkingClash
                            ? ui.doctor.checkingClash
                            : ui.doctor.clashButton}
                        </button>
                      </form>

                      {clashResult && (
                        <div className="space-y-3">
                          {clashResult.allergyClash.detected && (
                            <div className="rounded-xl border-2 border-[#E5484D] bg-red-50 p-4 space-y-1">
                              <div className="text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
                                {ui.doctor.redClashTitle}
                              </div>
                              <div className="text-base font-bold text-[#0F172A]">
                                {clashResult.allergyClash.headline}
                              </div>
                              <p className="text-sm text-[#475569]">
                                {clashResult.allergyClash.details}
                              </p>
                              {clashResult.allergyClash.conflictingAllergy && (
                                <span className="inline-block rounded-full border border-red-200 bg-white px-2.5 py-0.5 text-xs font-bold text-[#E5484D]">
                                  {clashResult.allergyClash.conflictingAllergy}
                                </span>
                              )}
                            </div>
                          )}

                          {clashResult.duplicateTest.detected && (
                            <div className="rounded-xl border border-teal-200 bg-[#ECFDF8] p-4 space-y-1">
                              <div className="text-xs font-extrabold uppercase tracking-wider text-[#00635D]">
                                {ui.doctor.amberDuplicateTitle}
                              </div>
                              <div className="text-base font-bold text-[#0F172A]">
                                {clashResult.duplicateTest.headline}
                              </div>
                              <p className="text-sm text-[#475569]">
                                {clashResult.duplicateTest.details}
                              </p>
                              {clashResult.duplicateTest
                                .priorHospitalAndDate && (
                                <span className="inline-block rounded-md bg-white border border-teal-200 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#00635D]">
                                  {
                                    clashResult.duplicateTest
                                      .priorHospitalAndDate
                                  }
                                </span>
                              )}
                            </div>
                          )}

                          {!clashResult.allergyClash.detected &&
                            !clashResult.duplicateTest.detected && (
                              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 space-y-1">
                                <div className="text-xs font-extrabold uppercase tracking-wider text-[#065F46]">
                                  {ui.doctor.clearClashTitle}
                                </div>
                                <p className="text-sm font-medium text-[#065F46]">
                                  {clashResult.safeSummary}
                                </p>
                              </div>
                            )}
                        </div>
                      )}
                    </section>

                    {/* Structured Clinical Intake Form */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-[#0F172A]">
                            {ui.doctor.logVisitTitle}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                            {ui.doctor.logVisitSubtitle}
                          </p>
                        </div>
                        <div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoSelected}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={parsingPhoto}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-50"
                          >
                            <Camera className="h-3.5 w-3.5 text-[#00635D]" />
                            <span>
                              {parsingPhoto
                                ? ui.doctor.scanningRx
                                : ui.doctor.scanRxButton}
                            </span>
                          </button>
                        </div>
                      </div>

                      {aiDraftBanner && (
                        <div className="rounded-xl border border-teal-200 bg-[#ECFDF8] px-4 py-2.5 text-xs font-semibold text-[#00635D]">
                          {t.tab1.aiDraftNotice}
                        </div>
                      )}

                      <form onSubmit={handleSaveVisit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="doc-visit-clinic"
                              className="block text-sm font-semibold text-[#0F172A]"
                            >
                              {ui.doctor.clinicInputLabel}
                            </label>
                            <input
                              id="doc-visit-clinic"
                              type="text"
                              value={effectiveDoctorClinic}
                              onChange={(e) => setClinicInput(e.target.value)}
                              placeholder={ui.doctor.clinicPlaceholder}
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="doc-visit-date"
                              className="block text-sm font-semibold text-[#0F172A]"
                            >
                              {ui.doctor.visitDateLabel}
                            </label>
                            <input
                              id="doc-visit-date"
                              type="date"
                              value={visitDate}
                              onChange={(e) => setVisitDate(e.target.value)}
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="doc-visit-diagnosis"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.doctor.diagnosisLabel}
                          </label>
                          <input
                            id="doc-visit-diagnosis"
                            type="text"
                            value={diagnosis}
                            onChange={(e) => setDiagnosis(e.target.value)}
                            placeholder={ui.doctor.diagnosisPlaceholder}
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="doc-visit-meds"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.doctor.medsLabel}
                          </label>
                          <textarea
                            id="doc-visit-meds"
                            rows={2}
                            value={medicines}
                            onChange={(e) => {
                              setMedicines(e.target.value);
                              setAllergyOverrideAck(false);
                            }}
                            placeholder={ui.doctor.medsPlaceholder}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#00635D] focus:outline-none focus:ring-2 focus:ring-[#00635D]/20"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="doc-visit-allergies"
                              className="block text-sm font-semibold text-[#0F172A]"
                            >
                              {ui.doctor.newAllergiesLabel}
                            </label>
                            <input
                              id="doc-visit-allergies"
                              type="text"
                              value={allergies}
                              onChange={(e) => setAllergies(e.target.value)}
                              placeholder={ui.doctor.newAllergiesPlaceholder}
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="doc-visit-labs"
                              className="block text-sm font-semibold text-[#0F172A]"
                            >
                              {ui.doctor.labsOrderedLabel}
                            </label>
                            <input
                              id="doc-visit-labs"
                              type="text"
                              value={labTests}
                              onChange={(e) => setLabTests(e.target.value)}
                              placeholder={ui.doctor.labsOrderedPlaceholder}
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="doc-visit-advice"
                            className="block text-sm font-semibold text-[#0F172A]"
                          >
                            {ui.doctor.adviceLabel}
                          </label>
                          <input
                            id="doc-visit-advice"
                            type="text"
                            value={advice}
                            onChange={(e) => setAdvice(e.target.value)}
                            placeholder={ui.doctor.advicePlaceholder}
                            className={INPUT_CLASS}
                          />
                        </div>

                        {/* Real-Time Allergy Clash Interception Guardrail */}
                        {liveAllergyClashes.length > 0 && (
                          <div
                            role="alert"
                            className="rounded-xl border-2 border-[#E5484D] bg-red-50 p-4 space-y-3"
                          >
                            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#E5484D]">
                              <span>{ui.doctor.liveClashTitle}</span>
                            </div>

                            <ul className="space-y-2">
                              {liveAllergyClashes.map((clash) => (
                                <li
                                  key={`${clash.drugName}-${clash.recordedAllergy}`}
                                  className="rounded-lg border border-red-200 bg-white/90 px-3.5 py-2.5 text-xs sm:text-sm text-[#0F172A] leading-relaxed"
                                >
                                  <strong className="font-bold text-[#E5484D]">
                                    {clash.recordedAllergy}
                                  </strong>{" "}
                                  {ui.doctor.liveClashConflictWord}{" "}
                                  <strong className="font-bold text-[#0F172A]">
                                    {clash.drugName}
                                  </strong>
                                  .{" "}
                                  <span className="text-[#475569]">
                                    {language === "bn"
                                      ? clash.alternativeSuggestionBn
                                      : clash.alternativeSuggestionEn}
                                  </span>
                                </li>
                              ))}
                            </ul>

                            <label className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={allergyOverrideAck}
                                onChange={(e) =>
                                  setAllergyOverrideAck(e.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#E5484D] text-[#E5484D] focus:ring-[#E5484D]"
                              />
                              <span>{ui.doctor.liveClashOverrideLabel}</span>
                            </label>
                          </div>
                        )}

                        <div className="pt-2 space-y-2">
                          <button
                            type="submit"
                            disabled={
                              savingVisit ||
                              (liveAllergyClashes.length > 0 &&
                                !allergyOverrideAck)
                            }
                            className="min-h-[48px] w-full sm:w-auto rounded-xl bg-[#00635D] px-6 text-sm font-semibold text-white hover:bg-[#004D48] disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {savingVisit
                              ? ui.doctor.savingClinicalVisit
                              : ui.doctor.saveClinicalVisit}
                          </button>
                          {liveAllergyClashes.length > 0 &&
                            !allergyOverrideAck && (
                              <p className="text-xs font-medium text-[#E5484D]">
                                {ui.doctor.liveClashBlockedHint}
                              </p>
                            )}
                        </div>
                      </form>
                    </section>
                  </div>
                )}

                {/* DOCTOR TAB 3: FULL HISTORY (STRICTLY READ-ONLY, NO ERASE OR EDIT CONTROLS) */}
                {activeTab === "history" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-lg font-bold text-[#0F172A]">
                            {ui.doctor.historyTitle}
                          </h2>
                          <span className="rounded-full border border-slate-200 bg-[#F8FAFB] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569]">
                            {ui.doctor.readOnlyBadge}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#475569]">
                          {ui.doctor.historySubtitle}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={loadingMemory}
                        onClick={() => void loadPatientMemory(activePatient.id)}
                        className="self-start inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${
                            loadingMemory ? "animate-spin" : ""
                          }`}
                        />
                        <span>
                          {loadingMemory
                            ? ui.doctor.loadingHistory
                            : ui.doctor.refreshHistory}
                        </span>
                      </button>
                    </div>

                    {renderAllergyAndMedicineSummaryCards(
                      timelineSummary.allergies,
                      timelineSummary.medicines
                    )}

                    {renderHealthStoryCard()}

                    {renderGroupedVisitHistoryList(false, ui.doctor.emptyHistory)}
                  </section>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Patient-Only Confirmation Popup Modal for Erase Memory */}
      {role !== "doctor" && showForgetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forget-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3
              id="forget-modal-title"
              className="text-lg font-bold text-[#E5484D]"
            >
              {t.tab3.modalTitle}
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              {t.tab3.modalBody}
            </p>
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-mono font-bold text-[#E5484D]">
              {activePatient.name} · {activePatient.id}
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForgetModal(false)}
                disabled={forgetting}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-[#475569] hover:bg-slate-50"
              >
                {t.tab3.modalCancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmForget}
                disabled={forgetting}
                className="min-h-[44px] rounded-xl bg-[#E5484D] px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {forgetting ? t.tab3.forgetting : t.tab3.modalConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
