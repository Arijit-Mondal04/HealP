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

function mergeDefinedProfileFields(
  existing: CustomPatient,
  incoming: CustomPatient
): CustomPatient {
  return {
    ...existing,
    id: existing.id || incoming.id,
    name: incoming.name?.trim() || existing.name,
    ageGender: incoming.ageGender?.trim() || existing.ageGender,
    dob: incoming.dob?.trim() || existing.dob,
    sex: incoming.sex || existing.sex,
    preferredLanguage: incoming.preferredLanguage || existing.preferredLanguage,
    mobile: incoming.mobile?.trim() || existing.mobile,
    guardianName: incoming.guardianName?.trim() || existing.guardianName,
    locality: incoming.locality?.trim() || existing.locality,
    bloodGroup: incoming.bloodGroup?.trim() || existing.bloodGroup,
    allergies:
      incoming.allergies && incoming.allergies.length > 0
        ? incoming.allergies
        : existing.allergies,
    emergencyContact:
      incoming.emergencyContact?.trim() || existing.emergencyContact,
    abhaNumber: incoming.abhaNumber?.trim() || existing.abhaNumber,
    createdAt: existing.createdAt || incoming.createdAt,
  };
}

export function upsertCustomPatientInStorage(profile: CustomPatient) {
  if (typeof window === "undefined") return;
  const trimmedId = profile.id.trim();
  const trimmedName = profile.name.trim();
  if (!trimmedId || !trimmedName) return;

  const current = parseCustomPatients(getCustomPatientsSnapshot());
  const existingIdx = current.findIndex(
    (p) => p.id.toLowerCase() === trimmedId.toLowerCase()
  );

  if (existingIdx >= 0) {
    const merged = mergeDefinedProfileFields(current[existingIdx], {
      ...profile,
      id: current[existingIdx].id,
      name: trimmedName,
    });
    const next = [...current];
    next[existingIdx] = merged;
    saveCustomPatientsToStorage(next);
    return;
  }

  saveCustomPatientsToStorage([
    {
      ...profile,
      id: trimmedId,
      name: trimmedName,
    },
    ...current,
  ]);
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
  language: Language,
  hydratedFallback?: CustomPatient | null
): {
  name: string;
  ageGender?: string;
  defaultReason: string;
  defaultClashCheck: string;
  sampleVisit: (typeof DEMO_PATIENTS)[number]["sampleVisit"];
} {
  const normalizedTarget = patientId.trim().toLowerCase();
  const demo = DEMO_PATIENTS.find(
    (p) => p.id.toLowerCase() === normalizedTarget
  );
  if (demo) {
    return {
      name: language === "bn" ? demo.nameBn : demo.name,
      ageGender: demo.ageSex,
      defaultReason: demo.defaultReason,
      defaultClashCheck: demo.defaultClashCheck,
      sampleVisit: demo.sampleVisit,
    };
  }

  const custom = customPatients.find(
    (p) => p.id.toLowerCase() === normalizedTarget
  );
  const resolved =
    custom && hydratedFallback && hydratedFallback.id.toLowerCase() === normalizedTarget
      ? mergeDefinedProfileFields(custom, hydratedFallback)
      : custom ??
        (hydratedFallback &&
        hydratedFallback.id.toLowerCase() === normalizedTarget
          ? hydratedFallback
          : null);

  if (resolved) {
    return {
      name: resolved.name,
      ageGender: resolved.ageGender,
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

const INVALID_PROFILE_NAME_RE =
  /^(?:dr\.?\s|patient$|unknown|none|not\s+specified|hp[-\s]?\d{4}[-\s]?\d{4}|patient[_\s-])/i;
const HOSPITAL_NAME_NOISE_RE =
  /\b(?:hospital|medical\s+college|clinic|polyclinic|opd)\b/i;

function normalizeSexValue(raw?: string | null): PatientSex | undefined {
  if (!raw) return undefined;
  const lower = raw.trim().toLowerCase();
  if (lower === "m" || lower === "male") return "male";
  if (lower === "f" || lower === "female") return "female";
  if (lower === "other" || lower === "o") return "other";
  return undefined;
}

function formatSexDisplayLabel(sex: PatientSex): string {
  return sex === "male" ? "Male" : sex === "female" ? "Female" : "Other";
}

function sanitizeExtractedName(raw: string): string | null {
  const cleaned = raw
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[.;,:\s]+$/, "")
    .trim();
  if (cleaned.length < 2 || cleaned.length > 80) return null;
  if (INVALID_PROFILE_NAME_RE.test(cleaned)) return null;
  if (HOSPITAL_NAME_NOISE_RE.test(cleaned)) return null;
  return cleaned;
}

/**
 * Parses patient identity metadata (name, age/gender, DOB, sex, blood group,
 * and baseline allergies) from Geniffy memory text strings and records.
 */
export function extractPatientProfileFromMemory(
  patientId: string,
  sources: Array<string | null | undefined>
): CustomPatient | null {
  let name: string | null = null;
  let ageGender: string | undefined;
  let dob: string | undefined;
  let sex: PatientSex | undefined;
  let ageNumber: number | null = null;
  let bloodGroup: string | undefined;
  const allergyList: string[] = [];

  for (const rawSource of sources) {
    if (!rawSource || /nothing is known about this patient yet/i.test(rawSource)) {
      continue;
    }

    const lines = rawSource
      .replace(/\|/g, "\n")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (const line of lines) {
      const strippedLine = line
        .replace(/^\[Patient Profile\]\s*/i, "")
        .replace(/\[(?:Conversation|Session|Memory|Recorded)[^\]]*\]/gi, " ")
        .trim();

      if (!name) {
        const namePatterns = [
          /(?:Patient(?:'s)?\s+(?:Full\s+)?Name|Full\s+Name)\s*(?::|-|is)\s*([^|.\n;()]+)/i,
          /(?:The\s+user(?:'s)?|Patient)\s+name\s+is\s+([^|.\n;()]+)/i,
          /^(?:[-•*]\s*)?Name\s*[:\-]\s*([^|.\n;()]+)/i,
        ];
        for (const pat of namePatterns) {
          const match = strippedLine.match(pat);
          if (match?.[1]) {
            const candidate = sanitizeExtractedName(match[1]);
            if (candidate) {
              name = candidate;
              break;
            }
          }
        }
      }

      if (!dob) {
        const dobMatch = strippedLine.match(
          /\b(?:DOB|Date\s+of\s+Birth)\s*[:\-]\s*(\d{4}-\d{2}-\d{2})\b/i
        );
        if (dobMatch?.[1]) {
          dob = dobMatch[1];
        }
      }

      if (!ageGender) {
        const ageSexLabelMatch = strippedLine.match(
          /\bAge\s*\/\s*(?:Gender|Sex)\s*[:\-]\s*(\d{1,3}\s*\/\s*(?:Male|Female|Other))\b/i
        );
        if (ageSexLabelMatch?.[1]) {
          const parts = ageSexLabelMatch[1].split("/").map((p) => p.trim());
          const parsedSex = normalizeSexValue(parts[1]);
          if (parsedSex) {
            sex = parsedSex;
            ageGender = `${parts[0]} / ${formatSexDisplayLabel(parsedSex)}`;
          }
        }
      }

      if (ageNumber === null) {
        const ageMatch =
          strippedLine.match(/\bAge\s*(?::|-|is)\s*(\d{1,3})\b/i) ??
          strippedLine.match(/\b(\d{1,3})[\s-]*(?:years?\s+old|yrs?|y\/o)\b/i);
        if (ageMatch?.[1]) {
          const n = Number(ageMatch[1]);
          if (n >= 0 && n <= 130) ageNumber = n;
        }
      }

      if (!sex) {
        const sexMatch =
          strippedLine.match(
            /\b(?:Gender|Sex)\s*(?::|-|is)\s*(Male|Female|Other|M|F)\b/i
          ) ??
          strippedLine.match(
            /\b\d{1,3}\s*(?:years?\s+old|yrs?|y\/o|\/)\s*(Male|Female|Other)\b/i
          );
        if (sexMatch?.[1]) {
          sex = normalizeSexValue(sexMatch[1]);
        }
      }

      if (!bloodGroup) {
        const bloodMatch = strippedLine.match(
          /\bBlood\s*Group\s*[:\-]\s*((?:A|B|AB|O)[+-])\b/i
        );
        if (bloodMatch?.[1]) {
          bloodGroup = bloodMatch[1].toUpperCase();
        }
      }

      if (/^\[Patient Profile\]/i.test(line) || /\bKnown\s+Allergies\s*[:\-]/i.test(strippedLine)) {
        const allergyMatch = strippedLine.match(
          /\bKnown\s+Allergies\s*[:\-]\s*([^|\n]+)/i
        );
        if (allergyMatch?.[1]) {
          for (const part of allergyMatch[1].split(/[,;]/)) {
            const clean = part.trim();
            if (clean && !/^none$/i.test(clean) && !allergyList.includes(clean)) {
              allergyList.push(clean);
            }
          }
        }
      }
    }
  }

  if (!ageGender) {
    const computedAge = ageNumber ?? computeAgeFromDob(dob);
    if (computedAge !== null && sex) {
      ageGender = `${computedAge} / ${formatSexDisplayLabel(sex)}`;
    } else if (sex) {
      ageGender = formatSexDisplayLabel(sex);
    } else if (computedAge !== null) {
      ageGender = `${computedAge} yrs`;
    }
  }

  if (!name && !ageGender) {
    return null;
  }

  return {
    id: patientId.trim(),
    name: name || formatPatientIdAsName(patientId),
    ageGender,
    dob,
    sex,
    bloodGroup,
    allergies: allergyList.length > 0 ? allergyList : undefined,
  };
}

/**
 * Fetches patient profile metadata from the server-side Geniffy lookup
 * and syncs it into localStorage so header, initials, and ID card stay hydrated.
 */
export async function hydratePatientProfileFromServer(
  patientId: string
): Promise<CustomPatient | null> {
  const trimmed = patientId.trim();
  if (!trimmed) return null;

  try {
    const res = await fetch(
      `/api/patient-profile?patientId=${encodeURIComponent(trimmed)}`,
      { method: "GET" }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as {
      found?: boolean;
      profile?: CustomPatient | null;
    };

    if (data.found && data.profile?.name) {
      upsertCustomPatientInStorage(data.profile);
      return data.profile;
    }
    return null;
  } catch {
    return null;
  }
}
