import { Geniffy, GeniffyError, type Memory, type Source } from "geniffy";

const EMPTY_PATIENT_BRIEFING = "Nothing is known about this patient yet.";
const COMPLETE_HISTORY_QUERY =
  "Complete medical history: allergies, diagnoses, medicines, and lab tests";

let sharedClient: Geniffy | null = null;

/**
 * Lazily creates and returns the single shared Geniffy client instance.
 * Deferring instantiation until first use keeps module imports safe when
 * GENIFFY_API_KEY is absent during build-time static analysis.
 */
function getClient(): Geniffy {
  if (!sharedClient) {
    sharedClient = new Geniffy();
  }
  return sharedClient;
}

function normalizePatientId(patientId: string): string {
  const trimmed = patientId.trim();
  if (!trimmed) {
    throw new Error("Patient ID must not be empty.");
  }
  return trimmed;
}

function toSpaceId(patientId: string): string {
  return "patient_" + normalizePatientId(patientId);
}

function readHeader(headers: unknown, name: string): string | undefined {
  if (!headers || typeof headers !== "object") {
    return undefined;
  }

  const maybeGet = (headers as { get?: (key: string) => string | null }).get;
  if (typeof maybeGet === "function") {
    return maybeGet.call(headers, name) ?? maybeGet.call(headers, name.toLowerCase()) ?? undefined;
  }

  const record = headers as Record<string, unknown>;
  const target = name.toLowerCase();
  for (const [key, value] of Object.entries(record)) {
    if (key.toLowerCase() === target && typeof value === "string" && value.trim()) {
      return value;
    }
  }
  return undefined;
}

function extractRequestId(error: unknown): string | undefined {
  if (error instanceof GeniffyError && error.requestId) {
    return error.requestId;
  }
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const errObj = error as {
    requestId?: unknown;
    headers?: unknown;
    response?: { headers?: unknown };
  };

  if (typeof errObj.requestId === "string" && errObj.requestId.trim()) {
    return errObj.requestId;
  }

  return (
    readHeader(errObj.headers, "x-request-id") ??
    readHeader(errObj.response?.headers, "x-request-id")
  );
}

function logGeniffyError(operation: string, error: unknown): void {
  const requestId = extractRequestId(error) ?? "unavailable";
  const status = error instanceof GeniffyError ? error.status : undefined;
  const code = error instanceof GeniffyError ? error.code : undefined;
  const message = error instanceof Error ? error.message : String(error);

  console.error(
    `[Geniffy Error] operation=${operation} X-Request-ID=${requestId}` +
      (status !== undefined ? ` status=${status}` : "") +
      (code ? ` code=${code}` : "") +
      ` message=${message}`
  );
}

async function runGeniffy<T>(operation: string, task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (error) {
    logGeniffyError(operation, error);
    throw error;
  }
}

export function isGeniffyError(error: unknown): error is GeniffyError {
  return error instanceof GeniffyError;
}

/**
 * Returns a Geniffy client bound to the isolated memory space for a patient.
 */
export function spaceFor(patientId: string): Geniffy {
  try {
    return getClient().space(toSpaceId(patientId));
  } catch (error) {
    logGeniffyError("spaceFor", error);
    throw error;
  }
}

/**
 * Retrieves a cue-focused clinical briefing for a patient.
 */
export async function recall(patientId: string, cue: string): Promise<string> {
  const normalizedCue = cue.trim();
  const briefing = await runGeniffy("recall", () =>
    spaceFor(patientId).briefing({ cue: normalizedCue })
  );

  if (!briefing || !briefing.trim()) {
    return EMPTY_PATIENT_BRIEFING;
  }

  return briefing;
}

/**
 * Saves ONLY factual visit or user-provided clinical input into the patient's memory space.
 */
export async function remember(patientId: string, note: string): Promise<Source> {
  const trimmedNote = note.trim();
  if (!trimmedNote) {
    throw new Error("Clinical visit note must not be empty.");
  }

  return runGeniffy("remember", () =>
    spaceFor(patientId).memories.add({
      messages: [{ role: "user", content: trimmedNote }],
    })
  );
}

/**
 * Retrieves the complete structured context string for a patient's medical history.
 */
export async function getAllMemories(patientId: string): Promise<string> {
  return runGeniffy("getAllMemories", () =>
    spaceFor(patientId).context(COMPLETE_HISTORY_QUERY)
  );
}

/**
 * Lists individual stored memory items for a patient (useful for correction workflows).
 */
export async function listMemoryRecords(patientId: string, limit = 50): Promise<Memory[]> {
  const page = await runGeniffy("listMemoryRecords", () =>
    spaceFor(patientId).memories.list({ limit })
  );
  return page.memories;
}

/**
 * Marks an existing memory as superseded and replaces it with corrected clinical text.
 */
export async function correctMemory(
  patientId: string,
  memoryId: string,
  updatedText: string
): Promise<{ id: number; corrected: boolean; source: Source }> {
  const numericId = Number(memoryId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error(`Invalid memoryId "${memoryId}". Expected a positive integer.`);
  }

  const trimmedText = updatedText.trim();
  if (!trimmedText) {
    throw new Error("Updated memory text must not be empty.");
  }

  return runGeniffy("correctMemory", () =>
    spaceFor(patientId).memories.correct(numericId, trimmedText)
  );
}

/**
 * Permanently erases all stored memories and sources for a patient's space.
 */
export async function forget(patientId: string): Promise<void> {
  const spaceId = toSpaceId(patientId);
  await runGeniffy("forget", () => getClient().forgetSpace(spaceId));
}

export type PatientMemoryRecord = Memory;
export type PatientMemorySource = Source;
