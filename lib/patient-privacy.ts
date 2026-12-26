export const PATIENT_PRIVACY_STORAGE_KEY = "healp_patient_privacy_v1";
const PATIENT_PRIVACY_EVENT = "healp-patient-privacy-updated";

export interface PatientPrivacySettings {
  hiddenRecordIds: number[];
  hiddenGroupKeys: string[];
  maskDoctorNames: boolean;
}

const DEFAULT_PRIVACY_SETTINGS: PatientPrivacySettings = {
  hiddenRecordIds: [],
  hiddenGroupKeys: [],
  maskDoctorNames: true,
};

const BREAK_GLASS_AUDIT_TEXT_RE = /\bEMERGENCY\s+BREAK-GLASS\b/i;

export function subscribePatientPrivacy(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PATIENT_PRIVACY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PATIENT_PRIVACY_EVENT, callback);
  };
}

export function getPatientPrivacySnapshot(): string {
  try {
    return window.localStorage.getItem(PATIENT_PRIVACY_STORAGE_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

export function getPatientPrivacyServerSnapshot(): string {
  return "{}";
}

function parsePrivacyStoreMap(
  raw: string
): Record<string, Partial<PatientPrivacySettings>> {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, Partial<PatientPrivacySettings>>;
  } catch {
    return {};
  }
}

function normalizePrivacyEntry(
  entry?: Partial<PatientPrivacySettings>
): PatientPrivacySettings {
  if (!entry) return DEFAULT_PRIVACY_SETTINGS;

  const hiddenRecordIds = Array.isArray(entry.hiddenRecordIds)
    ? Array.from(
        new Set(
          entry.hiddenRecordIds.filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n)
          )
        )
      )
    : [];

  const hiddenGroupKeys = Array.isArray(entry.hiddenGroupKeys)
    ? Array.from(
        new Set(
          entry.hiddenGroupKeys.filter(
            (k): k is string => typeof k === "string" && k.trim().length > 0
          )
        )
      )
    : [];

  const maskDoctorNames =
    typeof entry.maskDoctorNames === "boolean" ? entry.maskDoctorNames : true;

  return {
    hiddenRecordIds,
    hiddenGroupKeys,
    maskDoctorNames,
  };
}

function getStorageKeyForPatient(
  map: Record<string, Partial<PatientPrivacySettings>>,
  patientId: string
): string {
  const lower = patientId.trim().toLowerCase();
  const matched = Object.keys(map).find((k) => k.toLowerCase() === lower);
  return matched ?? patientId.trim();
}

export function parsePatientPrivacySettings(
  raw: string,
  patientId: string
): PatientPrivacySettings {
  const map = parsePrivacyStoreMap(raw);
  const key = getStorageKeyForPatient(map, patientId);
  return normalizePrivacyEntry(map[key]);
}

function savePrivacyStoreMap(
  map: Record<string, Partial<PatientPrivacySettings>>
) {
  window.localStorage.setItem(
    PATIENT_PRIVACY_STORAGE_KEY,
    JSON.stringify(map)
  );
  window.dispatchEvent(new Event(PATIENT_PRIVACY_EVENT));
}

export function isVisitGroupHidden(
  settings: PatientPrivacySettings,
  groupKey: string,
  recordIds: number[]
): boolean {
  if (settings.hiddenGroupKeys.includes(groupKey)) return true;
  if (recordIds.length === 0) return false;
  return recordIds.every((id) => settings.hiddenRecordIds.includes(id));
}

export function toggleHiddenVisitForPatient(
  patientId: string,
  groupKey: string,
  recordIds: number[]
) {
  if (typeof window === "undefined") return;
  const map = parsePrivacyStoreMap(getPatientPrivacySnapshot());
  const storageKey = getStorageKeyForPatient(map, patientId);
  const current = normalizePrivacyEntry(map[storageKey]);
  const currentlyHidden = isVisitGroupHidden(current, groupKey, recordIds);

  const idSet = new Set(current.hiddenRecordIds);
  const keySet = new Set(current.hiddenGroupKeys);

  if (currentlyHidden) {
    keySet.delete(groupKey);
    for (const id of recordIds) {
      idSet.delete(id);
    }
  } else {
    keySet.add(groupKey);
    for (const id of recordIds) {
      idSet.add(id);
    }
  }

  map[storageKey] = {
    hiddenRecordIds: Array.from(idSet),
    hiddenGroupKeys: Array.from(keySet),
    maskDoctorNames: current.maskDoctorNames,
  };
  savePrivacyStoreMap(map);
}

export function setMaskDoctorNamesForPatient(
  patientId: string,
  maskDoctorNames: boolean
) {
  if (typeof window === "undefined") return;
  const map = parsePrivacyStoreMap(getPatientPrivacySnapshot());
  const storageKey = getStorageKeyForPatient(map, patientId);
  const current = normalizePrivacyEntry(map[storageKey]);

  map[storageKey] = {
    ...current,
    maskDoctorNames,
  };
  savePrivacyStoreMap(map);
}

export function clearPatientPrivacyForPatient(patientId: string) {
  if (typeof window === "undefined") return;
  const map = parsePrivacyStoreMap(getPatientPrivacySnapshot());
  const storageKey = getStorageKeyForPatient(map, patientId);
  if (storageKey in map) {
    delete map[storageKey];
    savePrivacyStoreMap(map);
  }
}

/**
 * Masks personal doctor names (e.g., "Dr. Arindam Sen", "Dr Arindam", and
 * "[Doctor-verified · Dr. ...]") so new clinicians see a generic verified badge.
 */
export function maskDoctorNames(text: string): string {
  if (!text) return text;
  const withoutTags = text.replace(
    /\[Doctor-verified(?:\s*·\s*[^\]]+)?\]/gi,
    "[Verified Clinician (Prior Hospital)]"
  );
  return withoutTags.replace(
    /\bdr\.?\s+[a-z][a-z.'-]*(?:\s+(?!(?:at|in|on|from|by|for|to|of|with|who|and|or|the|is|was|has|had|prescribed|noted|advised|ordered|reviewed|logged|verified|confirmed|said|added|recorded|reported|suggested|diagnosed|recommended)\b)[a-z][a-z.'-]*){0,2}/gi,
    "Verified Clinician"
  );
}

export function maskDoctorTagInMemoryText(text: string): string {
  return maskDoctorNames(text);
}

export function isBreakGlassAuditRecord(text: string): boolean {
  return BREAK_GLASS_AUDIT_TEXT_RE.test(text);
}
