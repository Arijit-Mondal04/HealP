import type { Language } from "@/lib/i18n";

export type DashboardRole = "doctor" | "patient";

export interface DoctorBreakGlassMeta {
  patientId: string;
  reason: string;
  activatedAt: string;
}

export interface DoctorSession {
  name: string;
  clinic: string;
  regId: string;
  signedInAt: string;
  breakGlass?: DoctorBreakGlassMeta;
}

export const DOCTOR_SESSION_STORAGE_KEY = "healp_doctor_session";
const DOCTOR_SESSION_EVENT = "healp-doctor-session-updated";

export function subscribeDoctorSession(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DOCTOR_SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DOCTOR_SESSION_EVENT, callback);
  };
}

export function getDoctorSessionSnapshot(): string {
  try {
    return window.sessionStorage.getItem(DOCTOR_SESSION_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getDoctorSessionServerSnapshot(): string {
  return "";
}

export function parseDoctorSession(raw: string): DoctorSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as DoctorSession).name === "string" &&
      typeof (parsed as DoctorSession).clinic === "string" &&
      typeof (parsed as DoctorSession).regId === "string"
    ) {
      return parsed as DoctorSession;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDoctorSession(session: DoctorSession) {
  try {
    window.sessionStorage.setItem(
      DOCTOR_SESSION_STORAGE_KEY,
      JSON.stringify(session)
    );
    window.dispatchEvent(new Event(DOCTOR_SESSION_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearDoctorSession() {
  try {
    window.sessionStorage.removeItem(DOCTOR_SESSION_STORAGE_KEY);
    window.dispatchEvent(new Event(DOCTOR_SESSION_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function buildVisitSourceTag(
  role: DashboardRole,
  doctorSession: DoctorSession | null
): string {
  if (role === "doctor") {
    const docName = doctorSession?.name.trim();
    return docName ? `[Doctor-verified · ${docName}]` : "[Doctor-verified]";
  }
  return "[Patient-uploaded]";
}

export function applySourceTagToVisitFields(
  role: DashboardRole,
  doctorSession: DoctorSession | null,
  fields: {
    diagnosis: string;
    medicines: string;
    allergies: string;
    labTests: string;
    advice?: string;
  }
) {
  const tag = buildVisitSourceTag(role, doctorSession);
  const diagnosis = fields.diagnosis.trim();
  const medicines = fields.medicines.trim();
  const allergies = fields.allergies.trim();
  const labTests = fields.labTests.trim();
  const advice = fields.advice?.trim() ?? "";

  if (diagnosis) {
    return { diagnosis: `${tag} ${diagnosis}`, medicines, allergies, labTests, advice };
  }
  if (medicines) {
    return { diagnosis, medicines: `${tag} ${medicines}`, allergies, labTests, advice };
  }
  if (allergies) {
    return { diagnosis, medicines, allergies: `${tag} ${allergies}`, labTests, advice };
  }
  if (labTests) {
    return { diagnosis, medicines, allergies, labTests: `${tag} ${labTests}`, advice };
  }
  if (advice) {
    return { diagnosis, medicines, allergies, labTests, advice: `${tag} ${advice}` };
  }
  return { diagnosis, medicines, allergies, labTests, advice };
}

export interface ParsedSourceTag {
  sourceKind: "doctor" | "patient" | "emergency" | null;
  doctorName?: string;
  displayText: string;
}

export function parseMemorySourceTag(text: string): ParsedSourceTag {
  if (/\bEMERGENCY\s+BREAK-GLASS\b/i.test(text)) {
    return {
      sourceKind: "emergency",
      displayText: text,
    };
  }

  const docBracketMatch = text.match(
    /\[Doctor-verified(?:\s*·\s*([^\]]+))?\]\s*/i
  );
  if (docBracketMatch) {
    return {
      sourceKind: "doctor",
      doctorName: docBracketMatch[1]?.trim() || undefined,
      displayText: text.replace(docBracketMatch[0], "").trim(),
    };
  }

  const patientBracketMatch = text.match(/\[Patient-uploaded\]\s*/i);
  if (patientBracketMatch) {
    return {
      sourceKind: "patient",
      displayText: text.replace(patientBracketMatch[0], "").trim(),
    };
  }

  if (/\bDoctor-verified\b/i.test(text)) {
    return {
      sourceKind: "doctor",
      displayText: text,
    };
  }

  if (/\bPatient-uploaded\b/i.test(text)) {
    return {
      sourceKind: "patient",
      displayText: text,
    };
  }

  return {
    sourceKind: null,
    displayText: text,
  };
}

export const DOCTOR_PORTAL_COPY: Record<
  Language,
  {
    header: {
      home: string;
      demoBadge: string;
      forPatients: string;
    };
    patientPortalLink: string;
    stepper: {
      step1: string;
      step2: string;
    };
    step1: {
      heading: string;
      subheading: string;
      nameLabel: string;
      namePlaceholder: string;
      nameError: string;
      clinicLabel: string;
      clinicPlaceholder: string;
      clinicError: string;
      regLabel: string;
      regPlaceholder: string;
      regHelper: string;
      regError: string;
      submitButton: string;
    };
    step2: {
      signedInPrefix: string;
      switchLink: string;
      heading: string;
      subheading: string;
      patientIdLabel: string;
      patientIdPlaceholder: string;
      patientIdHelper: string;
      patientIdError: string;
      scanQrButton: string;
      scannedPrefix: string;
      scannerModalTitle: string;
      scannerCameraTab: string;
      scannerUploadTab: string;
      scannerCameraHint: string;
      scannerUploadHint: string;
      scannerUploadButton: string;
      scannerScanningFile: string;
      scannerCameraError: string;
      scannerInvalidQrError: string;
      scannerClose: string;
      requestOtpButton: string;
      otpLabel: string;
      otpDemoNote: string;
      otpError: string;
      resendCountdownPrefix: string;
      resendOtpButton: string;
      consentNote: string;
      verifyButton: string;
      breakGlassTitle: string;
      breakGlassSubtitle: string;
      breakGlassToggle: string;
      breakGlassReasonLabel: string;
      breakGlassReasons: Array<{ id: string; label: string }>;
      breakGlassButton: string;
      breakGlassActivating: string;
      breakGlassAuditNote: string;
      breakGlassErrorFallback: string;
    };
    dashboardRole: {
      doctorViewPrefix: string;
      fallbackClinician: string;
      switchToPatient: string;
      patientViewBadge: string;
      doctorLoginLink: string;
      doctorVerifiedBadge: string;
      verifiedClinicianMasked: string;
      patientUploadedBadge: string;
      emergencyAuditBadge: string;
    };
  }
> = {
  en: {
    header: {
      home: "Home",
      demoBadge: "TEST / DEMO DATA ONLY",
      forPatients: "For Patients",
    },
    patientPortalLink: "For Doctors / Clinics →",
    stepper: {
      step1: "1. Doctor Sign-In",
      step2: "2. Open Patient Record",
    },
    step1: {
      heading: "Doctor & Clinic Sign-In",
      subheading:
        "Verify your clinician details before requesting consent-gated access to a patient's briefing.",
      nameLabel: "Doctor Name",
      namePlaceholder: "e.g., Dr. Arindam Sen",
      nameError: "Please enter the doctor's name.",
      clinicLabel: "Hospital / Clinic Name",
      clinicPlaceholder: "e.g., City General OPD",
      clinicError: "Please enter your hospital or clinic name.",
      regLabel: "Medical Reg / HPR ID",
      regPlaceholder: "e.g., WBMC-48219",
      regHelper: "Demo mode accepts any non-empty registration or HPR ID.",
      regError: "Please enter your Medical Reg or HPR ID.",
      submitButton: "Continue to Patient Lookup",
    },
    step2: {
      signedInPrefix: "Signed in as",
      switchLink: "Switch",
      heading: "Open Patient Record (Consent-First)",
      subheading:
        "Enter the patient's HealP ID and verify their approval OTP to open the 30-second clinical briefing.",
      patientIdLabel: "Patient HealP ID",
      patientIdPlaceholder: "e.g., HP-4829-1736",
      patientIdHelper:
        "Ask the patient for their HealP ID from their card or app.",
      patientIdError:
        "Enter a valid HealP ID (e.g., HP-4829-1736 or ramesh_das_demo).",
      scanQrButton: "Scan QR",
      scannedPrefix: "Scanned",
      scannerModalTitle: "Scan Patient HealP QR",
      scannerCameraTab: "Live Camera Scan",
      scannerUploadTab: "Upload ID Card / QR Image",
      scannerCameraHint:
        "Point your camera at the patient's HealP ID card or digital QR code.",
      scannerUploadHint:
        "Choose a saved HealP ID card PNG or QR screenshot from this device.",
      scannerUploadButton: "Choose QR / ID Image",
      scannerScanningFile: "Decoding QR image...",
      scannerCameraError:
        "Could not start camera. Allow camera permission or switch to Upload ID Card / QR Image.",
      scannerInvalidQrError:
        "QR code did not contain a valid HealP ID (e.g., HP-XXXX-XXXX).",
      scannerClose: "Close",
      requestOtpButton: "Request Patient OTP",
      otpLabel: "Patient approval OTP",
      otpDemoNote: "Demo mode: enter any 6 digits, e.g. 123456",
      otpError: "Please enter all 6 digits of the approval OTP.",
      resendCountdownPrefix: "Resend OTP in",
      resendOtpButton: "Resend OTP",
      consentNote:
        "Ask the patient for the 6-digit approval code to unlock their 30-second briefing.",
      verifyButton: "Verify OTP & Open Briefing",
      breakGlassTitle: "Emergency Break-Glass (Unconscious Patient / ER)",
      breakGlassSubtitle:
        "Bypass patient OTP only in life-threatening emergencies. Access is logged permanently to the patient's medical timeline.",
      breakGlassToggle: "Open ER Break-Glass Override",
      breakGlassReasonLabel: "Select Emergency Reason",
      breakGlassReasons: [
        { id: "Unconscious / Trauma ER", label: "Unconscious / Trauma ER" },
        {
          id: "Acute Anaphylaxis / Cardiac",
          label: "Acute Anaphylaxis / Cardiac",
        },
        { id: "Unable to provide OTP", label: "Unable to provide OTP" },
      ],
      breakGlassButton: "Activate Break-Glass Access",
      breakGlassActivating: "Logging ER audit & unlocking...",
      breakGlassAuditNote:
        "Reveals ONLY Severe Allergies, Active Medications, and Critical Conditions / Recent Labs. Full visit notes remain hidden.",
      breakGlassErrorFallback:
        "Could not record emergency audit entry. Check connection and try again.",
    },
    dashboardRole: {
      doctorViewPrefix: "Doctor View",
      fallbackClinician: "Clinician Session",
      switchToPatient: "Switch to Patient View",
      patientViewBadge: "Patient View",
      doctorLoginLink: "Doctor Login →",
      doctorVerifiedBadge: "Doctor-verified",
      verifiedClinicianMasked: "Verified Clinician (Prior Hospital)",
      patientUploadedBadge: "Patient-uploaded",
      emergencyAuditBadge: "Emergency Break-Glass Audit",
    },
  },
  bn: {
    header: {
      home: "হোম",
      demoBadge: "শুধুমাত্র টেস্ট / ডেমো ডেটা",
      forPatients: "রোগীদের জন্য",
    },
    patientPortalLink: "ডাক্তার / ক্লিনিকের জন্য →",
    stepper: {
      step1: "১. ডাক্তার লগ ইন",
      step2: "২. রোগীর রেকর্ড খুলুন",
    },
    step1: {
      heading: "ডাক্তার ও ক্লিনিক লগ ইন",
      subheading:
        "রোগীর সম্মতি-ভিত্তিক ব্রিফিং দেখতে প্রথমে আপনার ক্লিনিক্যাল পরিচয় নিশ্চিত করুন।",
      nameLabel: "ডাক্তারের নাম",
      namePlaceholder: "যেমন: Dr. Arindam Sen",
      nameError: "অনুগ্রহ করে ডাক্তারের নাম লিখুন।",
      clinicLabel: "হাসপাতাল / ক্লিনিকের নাম",
      clinicPlaceholder: "যেমন: City General OPD",
      clinicError: "অনুগ্রহ করে হাসপাতাল বা ক্লিনিকের নাম লিখুন।",
      regLabel: "মেডিকেল রেজিস্ট্রেশন / HPR ID",
      regPlaceholder: "যেমন: WBMC-48219",
      regHelper: "ডেমো মোডে যেকোনো সঠিক রেজিস্ট্রেশন বা HPR ID গ্রহণ করা হয়।",
      regError: "অনুগ্রহ করে মেডিকেল রেজিস্ট্রেশন বা HPR ID লিখুন।",
      submitButton: "রোগীর রেকর্ড ধাপে যান",
    },
    step2: {
      signedInPrefix: "লগ ইন করা হয়েছে",
      switchLink: "পরিবর্তন করুন",
      heading: "রোগীর রেকর্ড খুলুন (সম্মতি-প্রথম)",
      subheading:
        "রোগীর HealP ID লিখুন এবং ৩০-সেকেন্ডের ক্লিনিক্যাল ব্রিফিং খুলতে অনুমোদনের OTP যাচাই করুন।",
      patientIdLabel: "রোগীর HealP ID",
      patientIdPlaceholder: "যেমন: HP-4829-1736",
      patientIdHelper: "রোগীর কার্ড বা অ্যাপ থেকে তাদের HealP ID জেনে নিন।",
      patientIdError:
        "একটি সঠিক HealP ID লিখুন (যেমন HP-4829-1736)।",
      scanQrButton: "QR স্ক্যান করুন",
      scannedPrefix: "স্ক্যান হয়েছে",
      scannerModalTitle: "রোগীর HealP QR স্ক্যান করুন",
      scannerCameraTab: "লাইভ ক্যামেরা স্ক্যান",
      scannerUploadTab: "ID কার্ড / QR ছবি আপলোড",
      scannerCameraHint:
        "রোগীর HealP ID কার্ড বা মোবাইল স্ক্রিনের QR কোডের দিকে ক্যামেরা ধরুন।",
      scannerUploadHint:
        "এই ডিভাইস থেকে সেভ করা HealP ID কার্ডের PNG বা QR ছবি বেছে নিন।",
      scannerUploadButton: "QR / ID ছবি বেছে নিন",
      scannerScanningFile: "QR ছবি পড়া হচ্ছে...",
      scannerCameraError:
        "ক্যামেরা চালু করা যায়নি। অনুমতি দিন অথবা 'ID কার্ড / QR ছবি আপলোড' ট্যাব ব্যবহার করুন।",
      scannerInvalidQrError:
        "এই QR কোডে কোনো সঠিক HealP ID পাওয়া যায়নি (যেমন HP-XXXX-XXXX)।",
      scannerClose: "বন্ধ করুন",
      requestOtpButton: "রোগীর OTP অনুরোধ করুন",
      otpLabel: "রোগীর অনুমোদন OTP",
      otpDemoNote: "ডেমো মোড: যেকোনো ৬টি সংখ্যা লিখুন, যেমন 123456",
      otpError: "অনুগ্রহ করে অনুমোদনের ৬-অঙ্কের সম্পূর্ণ OTP লিখুন।",
      resendCountdownPrefix: "পুনরায় OTP পাঠান",
      resendOtpButton: "পুনরায় OTP পাঠান",
      consentNote:
        "৩০-সেকেন্ডের ব্রিফিং আনলক করতে রোগীর কাছ থেকে ৬-অঙ্কের অনুমোদন কোডটি চান।",
      verifyButton: "OTP যাচাই করে ব্রিফিং খুলুন",
      breakGlassTitle: "জরুরি ব্রেক-গ্লাস অ্যাক্সেস (অচেতন রোগী / ER)",
      breakGlassSubtitle:
        "শুধুমাত্র জীবন-সঙ্কটাপন্ন জরুরি অবস্থায় OTP ছাড়াই প্রবেশ করুন। এই অ্যাক্সেস রোগীর টাইমলাইনে স্থায়ীভাবে নথিভুক্ত হবে।",
      breakGlassToggle: "জরুরি ER ব্রেক-গ্লাস খুলুন",
      breakGlassReasonLabel: "জরুরি কারণ নির্বাচন করুন",
      breakGlassReasons: [
        { id: "Unconscious / Trauma ER", label: "অচেতন অবস্থা / ট্রমা ER" },
        {
          id: "Acute Anaphylaxis / Cardiac",
          label: "তীব্র অ্যানাফিল্যাক্সিস / হৃদরোগ",
        },
        { id: "Unable to provide OTP", label: "OTP দিতে অক্ষম" },
      ],
      breakGlassButton: "ব্রেক-গ্লাস অ্যাক্সেস চালু করুন",
      breakGlassActivating: "ER অডিট লগ করে আনলক হচ্ছে...",
      breakGlassAuditNote:
        "শুধুমাত্র গুরুতর অ্যালার্জি, চলমান ওষুধ এবং জরুরি ল্যাব দেখাবে। পূর্ণ ভিজিট নোট গোপন থাকবে।",
      breakGlassErrorFallback:
        "জরুরি অডিট রেকর্ড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
    },
    dashboardRole: {
      doctorViewPrefix: "ডাক্তার ভিউ",
      fallbackClinician: "ক্লিনিশিয়ান সেশন",
      switchToPatient: "রোগী ভিউতে যান",
      patientViewBadge: "রোগী ভিউ",
      doctorLoginLink: "ডাক্তার লগ ইন →",
      doctorVerifiedBadge: "ডাক্তার-যাচাইকৃত",
      verifiedClinicianMasked: "যাচাইকৃত চিকিৎসক (পূর্ববর্তী হাসপাতাল)",
      patientUploadedBadge: "রোগী-আপলোডকৃত",
      emergencyAuditBadge: "জরুরি ব্রেক-গ্লাস অডিট",
    },
  },
};
