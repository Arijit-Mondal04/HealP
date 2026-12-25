import { DEMO_PATIENTS } from "@/lib/hospitals";
import type { Language } from "@/lib/i18n";

export type PatientSex = "male" | "female" | "other";

export interface CustomPatient {
  id: string;
  name: string;
  ageGender?: string;
  dob?: string;
  sex?: PatientSex;
  preferredLanguage?: Language;
  mobile?: string;
  guardianName?: string;
  locality?: string;
  bloodGroup?: string;
  allergies?: string[];
  emergencyContact?: string;
  abhaNumber?: string;
  createdAt?: string;
}

export const CUSTOM_PATIENTS_STORAGE_KEY = "healp_custom_patients_v1";
const CUSTOM_PATIENTS_EVENT = "healp-custom-patients-updated";
export const HEALP_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;

export function subscribeCustomPatients(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CUSTOM_PATIENTS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CUSTOM_PATIENTS_EVENT, callback);
  };
}

export function getCustomPatientsSnapshot(): string {
  try {
    return window.localStorage.getItem(CUSTOM_PATIENTS_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function getCustomPatientsServerSnapshot(): string {
  return "[]";
}

export function parseCustomPatients(raw: string): CustomPatient[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomPatient =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as CustomPatient).id === "string" &&
        typeof (item as CustomPatient).name === "string"
    );
  } catch {
    return [];
  }
}

export function saveCustomPatientsToStorage(patients: CustomPatient[]) {
  window.localStorage.setItem(
    CUSTOM_PATIENTS_STORAGE_KEY,
    JSON.stringify(patients)
  );
  window.dispatchEvent(new Event(CUSTOM_PATIENTS_EVENT));
}

const EXPLICIT_PATIENT_TRANSIENT_KEYS = [
  "healp_active_patient",
  "healp_active_patient_id",
  "healp_patient_session",
  "healp_patient_consent",
  "healp_onboarding_step",
  "healp_onboarding_state",
  "healp_onboarding_draft",
  "healp_last_created_card",
  "healp_last_created_patient",
  "healp_created_patient",
];

const PATIENT_TRANSIENT_PREFIXES = [
  "healp_patient_",
  "healp_onboarding_",
  "healp_last_created_",
];

/**
 * Clears active patient session, onboarding, and last-created-card keys from
 * both localStorage and sessionStorage without touching healp_doctor_session or
 * the saved custom patients directory (healp_custom_patients_v1).
 */
export function clearPatientSessionAndOnboardingStorage() {
  if (typeof window === "undefined") return;

  const storages: Storage[] = [];
  try {
    storages.push(window.localStorage);
  } catch {
    // Ignore storage access errors
  }
  try {
    storages.push(window.sessionStorage);
  } catch {
    // Ignore storage access errors
  }

  for (const storage of storages) {
    try {
      for (const key of EXPLICIT_PATIENT_TRANSIENT_KEYS) {
        storage.removeItem(key);
      }

      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (!key) continue;
        if (
          key === CUSTOM_PATIENTS_STORAGE_KEY ||
          key === "healp_doctor_session"
        ) {
          continue;
        }
        if (
          PATIENT_TRANSIENT_PREFIXES.some((prefix) => key.startsWith(prefix))
        ) {
          keysToRemove.push(key);
        }
      }

      for (const key of keysToRemove) {
        storage.removeItem(key);
      }
    } catch {
      // Ignore storage access errors
    }
  }
}

export function removeCustomPatientFromStorage(patientId: string) {
  const current = parseCustomPatients(getCustomPatientsSnapshot());
  const updated = current.filter((p) => p.id !== patientId);
  if (updated.length !== current.length) {
    saveCustomPatientsToStorage(updated);
  }
}

export function generateHealPId(name: string, existingIds: Set<string>): string {
  const normalized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  const base = normalized || "patient";
  if (!existingIds.has(base)) {
    return base;
  }
  let suffix = 2;
  while (existingIds.has(`${base}_${suffix}`)) {
    suffix += 1;
  }
  return `${base}_${suffix}`;
}

function randomFourDigits(): string {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return String(1000 + (buf[0] % 9000));
  }
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function generateSecureHealPId(existingIds: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `HP-${randomFourDigits()}-${randomFourDigits()}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `HP-${randomFourDigits()}-${Date.now().toString().slice(-4)}`;
}

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function computeAgeFromDob(dob?: string): number | null {
  if (!dob) return null;
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - parsed.getFullYear();
  const monthDiff = now.getMonth() - parsed.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getDate() < parsed.getDate())
  ) {
    age -= 1;
  }
  return age >= 0 && age <= 130 ? age : null;
}

export function formatAgeSexSummary(dob: string, sex: PatientSex): string {
  const age = computeAgeFromDob(dob);
  const sexLabel =
    sex === "male" ? "Male" : sex === "female" ? "Female" : "Other";
  return age !== null ? `${age} / ${sexLabel}` : sexLabel;
}

export function maskPatientName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Patient";
  if (parts.length === 1) {
    const single = parts[0];
    return single.length <= 2
      ? `${single[0]}*`
      : `${single.slice(0, Math.ceil(single.length / 2))}**`;
  }
  const first = parts[0];
  const last = parts[parts.length - 1];
  const maskedLast = `${last[0] ?? ""}**`;
  return `${first} ${maskedLast}`;
}

export function findDuplicateCustomPatient(
  patients: CustomPatient[],
  name: string,
  mobile: string
): CustomPatient | null {
  const targetName = name.trim().toLowerCase();
  const targetMobile = normalizeIndianMobile(mobile);

  for (const patient of patients) {
    const existingName = patient.name.trim().toLowerCase();
    const existingMobile = patient.mobile
      ? normalizeIndianMobile(patient.mobile)
      : "";
    if (targetName && existingName === targetName) {
      return patient;
    }
    if (
      targetMobile.length === 10 &&
      existingMobile.length === 10 &&
      existingMobile === targetMobile
    ) {
      return patient;
    }
  }
  return null;
}

export function formatPatientIdAsName(patientId: string): string {
  const words = patientId
    .split(/[_-]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (words.length === 0) return patientId;
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function resolvePatientDisplay(
  patientId: string,
  customPatients: CustomPatient[],
  language: Language
): {
  name: string;
  ageGender?: string;
  defaultReason: string;
  defaultClashCheck: string;
  sampleVisit: (typeof DEMO_PATIENTS)[number]["sampleVisit"];
} {
  const demo = DEMO_PATIENTS.find((p) => p.id === patientId);
  if (demo) {
    return {
      name: language === "bn" ? demo.nameBn : demo.name,
      ageGender: demo.ageSex,
      defaultReason: demo.defaultReason,
      defaultClashCheck: demo.defaultClashCheck,
      sampleVisit: demo.sampleVisit,
    };
  }

  const custom = customPatients.find((p) => p.id === patientId);
  if (custom) {
    return {
      name: custom.name,
      ageGender: custom.ageGender,
      defaultReason: "Follow-up evaluation across hospitals",
      defaultClashCheck: "Amoxicillin",
      sampleVisit: DEMO_PATIENTS[0].sampleVisit,
    };
  }

  return {
    name: formatPatientIdAsName(patientId),
    defaultReason: "Follow-up evaluation across hospitals",
    defaultClashCheck: "Amoxicillin",
    sampleVisit: DEMO_PATIENTS[0].sampleVisit,
  };
}
