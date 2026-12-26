import type { Language } from "@/lib/i18n";
import { parseMemorySourceTag } from "@/lib/doctor-session";

export interface MemoryRecordItem {
  id: number;
  text: string;
  kind: string;
  status: string;
  said_at?: string | null;
  learned_at?: string | null;
}

const PLACEHOLDER_ITEM_RE =
  /^(?:none(?:\s+(?:recorded|known|reported|applicable|yet))?|nil|n\/a|na|unknown|not\s+(?:recorded|known|applicable|specified)|no\s+known\s+(?:drug\s+)?allergies|no\s+(?:allergies|medicines?|medications?))$/i;

const STOPPED_CUE_RE = /\b(?:stopped|discontinued|ceased|paused|halted)\b/i;

const DOSAGE_PATTERN_RE =
  /\b(?:\d+(?:\.\d+)?\s*(?:mg|mcg|ml|morning|afternoon|evening|night)|od|bd|tds|qid|hs|sos|once\s+daily|twice\s+daily|thrice\s+daily|before\s+food|after\s+food|tab\.|cap\.)\b/i;

const DOSAGE_FRAGMENT_START_RE =
  /^\s*(?:\d+(?:\/\d+)?\s*(?:Morning|Afternoon|Evening|Night|Days?|Weeks?|Months?|Tabs?|Caps?|ml|mg|mcg|hrs?|hours?)|Morning|Afternoon|Evening|Night|Before\s+Food|After\s+Food|Empty\s+Stomach|With\s+Food|With\s+Water|Bedtime|Daily|Once\s+Daily|Twice\s+Daily|Thrice\s+Daily|OD|BD|TDS|QID|HS|SOS|PRN|Days?|Tot\s*:|Duration\s*:)/i;

const LAB_LINE_RE =
  /^(?:-\s*)?(?:lab\s*tests?(?:\s+done)?|diagnosis|visit\s+date|hospital\s*visit\s*record|advice(?:\s+given)?(?:\s*&\s*follow[-\s]?up)?|follow[-\s]?up|precautions|diet)\b/i;

const LAB_VALUE_NOISE_RE = /\b(?:wbc|rbc|platelet|creatinine|hba1c|uL|g\/dL)\b/i;

const GENIFFY_META_RE =
  /(?:what\s+happened\s*\(episodes\)\s*:|where\s+things\s+stand|no\s+question\s+or\s+task\s+was\s+attached|outcome\s*:\s*recorded\s+only|no\s+request\s+was\s+made|no\s+task\s+was\s+asked)/i;

function stripGeniffyTimestamps(text: string): string {
  return text
    .replace(/\[(?:Conversation|Session|Memory|Recorded)[^\]]*\]/gi, " ")
    .replace(
      /\[\s*\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2}(?::\d{2})?)?[^\]]*\]/g,
      " "
    )
    .replace(/[ \t]+/g, " ")
    .trim();
}

/**
 * Strips raw Geniffy metadata tags, internal status/episode boilerplate, and
 * third-person robotic phrasing so clinical text reads calmly for patients.
 */
export function cleanClinicalText(text: string): string {
  if (!text) return "";

  const withoutSourceTag = parseMemorySourceTag(text).displayText;
  const cleanedLines: string[] = [];

  for (const rawLine of withoutSourceTag.split(/\r?\n/)) {
    const timestampStripped = stripGeniffyTimestamps(rawLine).trim();
    if (!timestampStripped) continue;

    // Split multi-sentence lines so internal meta sentences can be dropped without losing adjacent facts
    const sentences = timestampStripped
      .split(/(?<!\bDr)(?<!\d)\.(?!\d)\s+(?=[A-Z0-9])/g)
      .map((s) => s.trim())
      .filter(Boolean);

    const keptSentences: string[] = [];
    for (const sentence of sentences) {
      if (GENIFFY_META_RE.test(sentence)) continue;
      keptSentences.push(sentence);
    }

    if (keptSentences.length === 0) continue;

    let rebuiltLine = keptSentences.join(". ");
    if (
      timestampStripped.endsWith(".") &&
      !rebuiltLine.endsWith(".") &&
      !rebuiltLine.endsWith(":")
    ) {
      rebuiltLine += ".";
    }

    rebuiltLine = rebuiltLine
      .replace(/\bThe user's\b/g, "Your")
      .replace(/\bthe user's\b/g, "your")
      .replace(/\bThe user had\b/g, "You had")
      .replace(/\bthe user had\b/g, "you had")
      .replace(/\bThe user has a recorded\b/gi, "Recorded")
      .replace(/\bThe user has\b/gi, "Recorded")
      .replace(/\bThe user shared\b/gi, "Recorded")
      .replace(/\s+([.,;])/g, "$1")
      .trim();

    if (rebuiltLine && !GENIFFY_META_RE.test(rebuiltLine)) {
      cleanedLines.push(rebuiltLine);
    }
  }

  return cleanedLines.join("\n").trim();
}

function cleanExtractedFragment(text: string): string {
  return stripGeniffyTimestamps(text)
    .replace(/^[-•*:\s]+/, "")
    .replace(/[.;,\s]+$/, "")
    .trim();
}

function splitOutsideParens(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;

  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    if (ch === "(") {
      depth += 1;
      current += ch;
    } else if (ch === ")") {
      if (depth > 0) depth -= 1;
      current += ch;
    } else if ((ch === "," || ch === ";") && depth === 0) {
      const trimmed = current.trim();
      if (trimmed) parts.push(trimmed);
      current = "";
    } else {
      current += ch;
    }
  }

  const tail = current.trim();
  if (tail) parts.push(tail);
  return parts;
}

function splitCandidateSegments(rawText: string): string[] {
  const normalized = stripGeniffyTimestamps(
    parseMemorySourceTag(rawText).displayText
  );
  if (!normalized) return [];

  const segments: string[] = [];
  for (const line of rawText.split(/\r?\n/)) {
    const cleanedLine = stripGeniffyTimestamps(
      parseMemorySourceTag(line).displayText
    );
    if (!cleanedLine) continue;

    // Split flattened structured headers ("... - Medicines & Doses: ... - Allergies: ... - Advice Given & Follow-Up: ...")
    const sectionParts = cleanedLine
      .split(
        /\s+-\s+(?=(?:Diagnosis|Medicines?(?:\s*&\s*Doses)?|Medications?|Rx|Allerg(?:y|ies)|Lab\s*Tests?(?:\s+Done)?|Advice(?:\s+Given)?(?:\s*&\s*Follow[-\s]?Up)?|Doctor'?s\s+Advice|Diet(?:\s*\/\s*Lifestyle)?\s*Advice|Precautions|Follow[-\s]?Up)\b)/i
      )
      .map((part) => part.trim())
      .filter(Boolean);

    for (const part of sectionParts) {
      // Split multi-sentence Geniffy summaries while keeping decimals, "Dr.", and "TAB./CAP." intact
      const sentences = part
        .split(
          /(?<!\b(?:Dr|DR|Tab|TAB|Cap|CAP|Syr|SYR|Inj|INJ))(?<!\d)\.(?!\d)\s+(?=[A-Z0-9])/g
        )
        .map((s) => s.trim())
        .filter(Boolean);

      if (sentences.length > 0) {
        segments.push(...sentences);
      } else {
        segments.push(part);
      }
    }
  }
  return segments;
}

function normalizeClinicalKey(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function extractBaseMedicineName(med: string): string {
  const withoutParens = med.replace(/\([^)]*\)/g, " ").trim();
  const withoutDose = withoutParens
    .replace(
      /\b\d+(?:\.\d+)?\s*(?:mg|mcg|ml|g|iu)\b.*$/i,
      ""
    )
    .replace(/\b(?:od|bd|tds|qid|hs|sos|once|twice|thrice)\b.*$/i, "")
    .trim();
  const firstToken = withoutDose.split(/\s+/)[0] ?? "";
  return firstToken.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

function isStoppedMedicine(med: string, stoppedEntries: string[]): boolean {
  if (stoppedEntries.length === 0) return false;
  const medNorm = normalizeClinicalKey(med);
  const medBase = extractBaseMedicineName(med);

  for (const stopped of stoppedEntries) {
    const stoppedNorm = normalizeClinicalKey(stopped);
    if (!stoppedNorm) continue;
    if (medNorm === stoppedNorm || medNorm.includes(stoppedNorm) || stoppedNorm.includes(medNorm)) {
      return true;
    }
    const stoppedBase = extractBaseMedicineName(stopped);
    if (stoppedBase.length >= 3 && medBase.length >= 3 && medBase === stoppedBase) {
      return true;
    }
  }
  return false;
}

function splitConjunctionItems(value: string): string[] {
  const commaParts = splitOutsideParens(value);
  const expanded: string[] = [];

  for (const rawPart of commaParts) {
    const part = rawPart.replace(/^\s*and\s+/i, "").trim();
    if (!part) continue;

    const andParts = part.split(
      /\s+and\s+(?=[a-z0-9-]+(?:\s+\d+(?:\.\d+)?\s*(?:mg|mcg|ml)|\s*\(|\s+(?:tablet|capsule|syrup|inhaler|drop|od|bd|tds|qid|once\s+daily|twice\s+daily)))/i
    );
    for (const item of andParts) {
      const cleaned = cleanExtractedFragment(item);
      if (cleaned && !PLACEHOLDER_ITEM_RE.test(cleaned)) {
        expanded.push(cleaned);
      }
    }
  }

  return expanded;
}

function stripTrailingClinicalContext(fragment: string): string {
  return cleanExtractedFragment(
    cleanExtractedFragment(fragment)
      .replace(
        /\s+(?:was|is|were|are)\s+(?:recorded|noted|reported|prescribed|given|started)$/i,
        ""
      )
      .replace(/\s+(?:since|due to|because of)\s+.+$/i, "")
      .replace(
        /\s+(?:during|on|at)\s+(?:the\s+)?\d{4}-\d{2}-\d{2}(?:\s+visit(?:\s+record)?)?$/i,
        ""
      )
      .replace(
        /\s+for\s+(?!\d+\s*(?:days?|weeks?|months?|years?|hrs?|hours?)\b)[A-Za-z][A-Za-z0-9\s-]*$/i,
        ""
      )
  );
}

function stripMedicineSentenceWrapper(value: string): string {
  let current = cleanExtractedFragment(value)
    .replace(/\bThe user's\b/g, "Your")
    .replace(/\bthe user's\b/g, "your");

  for (let pass = 0; pass < 2; pass += 1) {
    current = current
      .replace(
        /^(?:on\s+the\s+[^,]+?\s+visit(?:\s+record)?,?\s+)?(?:(?:the\s+(?:user|patient)(?:'s)?|your)\s+)?(?:(?:current|active|prescribed)\s+)?(?:medicines?|medications?|rx)(?:\s+(?:on|for|from|in|at|during)\s+[^:]+?)?\s+(?:is|are|was|were|:)\s+/i,
        ""
      )
      .replace(
        /^(?:(?:the\s+(?:user|patient)\s+)?(?:was|is|currently)?\s*)?(?:prescribed|taking|takes|started|given|recorded|active\s+medicines?\s*:?)\s+/i,
        ""
      )
      .trim();
  }

  return cleanExtractedFragment(current);
}

function extractAllergySubstanceKey(item: string): string {
  const withoutParens = item.replace(/\([^)]*\)/g, " ");
  const core = withoutParens
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ")
    .replace(
      /\b(?:allergy|allergies|allergic|reaction|severe|mild|moderate|critical|recorded|known|documented|drug|medication|sensitivity|anaphylaxis|to|during|visit|record)\b/gi,
      " "
    )
    .replace(/[^a-z0-9\s-]/gi, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  return core || normalizeClinicalKey(item);
}

function scoreAllergyDisplayQuality(item: string): number {
  let score = 0;
  if (/\([^)]+\)/.test(item)) score += 20;
  if (/\ballerg(?:y|ic|ies)\b/i.test(item)) score -= 25;
  if (/^[A-Z]/.test(item)) score += 10;
  score += Math.min(item.length, 40) / 10;
  return score;
}

export function mergeUniqueAllergies(
  existing: string[],
  incoming: string[]
): string[] {
  const bySubstance = new Map<string, string>();

  for (const candidate of [...existing, ...incoming]) {
    const cleaned = cleanExtractedFragment(candidate);
    if (!cleaned || PLACEHOLDER_ITEM_RE.test(cleaned)) continue;

    const key = extractAllergySubstanceKey(cleaned);
    const current = bySubstance.get(key);
    if (
      !current ||
      scoreAllergyDisplayQuality(cleaned) > scoreAllergyDisplayQuality(current)
    ) {
      bySubstance.set(key, cleaned);
    }
  }

  return Array.from(bySubstance.values());
}

function splitMedicineList(value: string): string[] {
  const expanded: string[] = [];
  const hasExplicitSemicolonOrNewline = /[;\n]/.test(value);

  const primaryParts: string[] = [];
  let current = "";
  let depth = 0;

  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    if (ch === "(") {
      depth += 1;
      current += ch;
    } else if (ch === ")") {
      if (depth > 0) depth -= 1;
      current += ch;
    } else if (hasExplicitSemicolonOrNewline) {
      if ((ch === ";" || ch === "\n" || ch === "\r") && depth === 0) {
        const trimmed = current.trim();
        if (trimmed) primaryParts.push(trimmed);
        current = "";
      } else {
        current += ch;
      }
    } else if (ch === "," && depth === 0) {
      const rest = value.slice(i + 1);
      if (DOSAGE_FRAGMENT_START_RE.test(rest)) {
        // Keep comma-separated timing/dosage fragments like "1 Morning, 1 Night" together
        current += ch;
      } else {
        const trimmed = current.trim();
        if (trimmed) primaryParts.push(trimmed);
        current = "";
      }
    } else {
      current += ch;
    }
  }

  const tail = current.trim();
  if (tail) primaryParts.push(tail);

  for (const rawPart of primaryParts) {
    const part = rawPart.replace(/^\s*and\s+/i, "").trim();
    if (!part) continue;

    const andParts = part.split(
      /\s+and\s+(?=(?:TAB|CAP|SYR|INJ)\.?\s+|[a-z0-9-]+(?:\s+\d+(?:\.\d+)?\s*(?:mg|mcg|ml)|\s*\(|\s+(?:tablet|capsule|syrup|inhaler|drop|od|bd|tds|qid|once\s+daily|twice\s+daily)))/i
    );
    for (const item of andParts) {
      const cleaned = cleanExtractedFragment(item);
      if (cleaned && !PLACEHOLDER_ITEM_RE.test(cleaned)) {
        expanded.push(cleaned);
      }
    }
  }

  return expanded;
}

/**
 * Splits a user-entered clinical list field (allergies or medicines) into clean,
 * deduplicated non-placeholder pills without breaking parenthetical dosages/timing.
 */
export function parseClinicalFieldItems(
  raw: string,
  kind: "allergy" | "medicine" = "allergy"
): string[] {
  const cleaned = cleanExtractedFragment(parseMemorySourceTag(raw).displayText);
  if (!cleaned || PLACEHOLDER_ITEM_RE.test(cleaned)) return [];
  if (kind === "medicine") {
    return mergeUniqueClinicalItems([], splitMedicineList(cleaned));
  }
  return mergeUniqueClinicalItems([], splitConjunctionItems(cleaned));
}

/**
 * Merges clinical pill lists case-insensitively while optionally removing any
 * medicines marked as stopped or discontinued.
 */
export function mergeUniqueClinicalItems(
  existing: string[],
  incoming: string[],
  stoppedItems: string[] = []
): string[] {
  const byKey = new Map<string, string>();

  for (const candidate of [...existing, ...incoming]) {
    const cleaned = stripMedicineSentenceWrapper(candidate);
    if (!cleaned || PLACEHOLDER_ITEM_RE.test(cleaned)) continue;
    if (isStoppedMedicine(cleaned, stoppedItems)) continue;

    const key = normalizeClinicalKey(cleaned);
    const current = byKey.get(key);
    if (!current || cleaned.length > current.length) {
      byKey.set(key, cleaned);
    }
  }

  const values = Array.from(byKey.values());
  // Drop shorter substring duplicates when a fuller dosage pill already includes them
  return values.filter((item) => {
    const itemNorm = normalizeClinicalKey(item);
    return !values.some((other) => {
      if (other === item) return false;
      const otherNorm = normalizeClinicalKey(other);
      return otherNorm.length > itemNorm.length && otherNorm.includes(itemNorm);
    });
  });
}

const BREAK_GLASS_AUDIT_RE = /\bEMERGENCY\s+BREAK-GLASS\b/i;

function extractAllergiesFromLine(line: string): string[] {
  if (BREAK_GLASS_AUDIT_RE.test(line)) {
    return [];
  }
  if (
    /\b(?:no(?:\s+known|\s+recorded)?\s+allerg(?:y|ies)|not\s+allergic)\b/i.test(
      line
    )
  ) {
    return [];
  }

  const results: string[] = [];

  const structuredMatch = line.match(/\ballerg(?:y|ies)\s*[:\-–]\s*(.+)/i);
  if (structuredMatch?.[1]) {
    results.push(...splitConjunctionItems(structuredMatch[1]));
    return results;
  }

  const naturalAllergyMatch = line.match(
    /(?:recorded\s+|known\s+|severe\s+|documented\s+)?allerg(?:y|ic)\s+to\s+(.+)/i
  );
  if (naturalAllergyMatch?.[1]) {
    const extracted = stripTrailingClinicalContext(naturalAllergyMatch[1]);
    if (extracted) {
      results.push(...splitConjunctionItems(extracted));
    }
    return results;
  }

  if (/anaphylaxis/i.test(line)) {
    const anaphylaxisParenMatch = line.match(
      /([A-Z][A-Za-z0-9-]+(?:\s+[A-Za-z0-9-]+)?\s*\([^)]*anaphylaxis[^)]*\))/i
    );
    if (anaphylaxisParenMatch?.[1]) {
      results.push(cleanExtractedFragment(anaphylaxisParenMatch[1]));
      return results;
    }

    const anaphylaxisToMatch = line.match(
      /anaphylaxis\s+(?:to|from|caused by)\s+(.+)/i
    );
    if (anaphylaxisToMatch?.[1]) {
      results.push(
        ...splitConjunctionItems(stripTrailingClinicalContext(anaphylaxisToMatch[1]))
      );
      return results;
    }

    const cleaned = cleanExtractedFragment(line);
    if (cleaned && cleaned.length <= 90) {
      results.push(cleaned);
    }
  }

  return results;
}

function extractStoppedMedicinesFromLine(line: string): string[] {
  if (!STOPPED_CUE_RE.test(line)) return [];
  const stopped: string[] = [];

  const prefixStopMatch = line.match(
    /(?:stopped|discontinued|ceased|paused|halted)(?:\s+taking)?\s+(.+)/i
  );
  if (prefixStopMatch?.[1]) {
    stopped.push(
      ...splitConjunctionItems(stripTrailingClinicalContext(prefixStopMatch[1]))
    );
  }

  const suffixStopMatch = line.match(
    /(.+?)\s+(?:has been|was|is|were|are)?\s*(?:stopped|discontinued|ceased|paused|halted)\b/i
  );
  if (suffixStopMatch?.[1]) {
    const cleanedSubject = cleanExtractedFragment(
      suffixStopMatch[1]
        .replace(/^(?:the\s+(?:user|patient)(?:'s)?\s+)?(?:medicine|medication)?\s*/i, "")
        .replace(/^(?:medication\s+update\s*\/?\s*stoppage\s+note\s*:\s*)/i, "")
    );
    if (cleanedSubject) {
      stopped.push(...splitConjunctionItems(cleanedSubject));
    }
  }

  return stopped;
}

function extractActiveMedicinesFromLine(line: string): string[] {
  if (BREAK_GLASS_AUDIT_RE.test(line)) return [];
  if (STOPPED_CUE_RE.test(line)) return [];
  if (LAB_LINE_RE.test(line)) return [];

  const structuredMedMatch = line.match(
    /(?:medicines?(?:\s*&\s*doses)?|medications?|rx)\s*[:\-–]\s*(.+)/i
  );
  if (structuredMedMatch?.[1]) {
    return splitMedicineList(structuredMedMatch[1]).map(
      stripMedicineSentenceWrapper
    );
  }

  const medicineIsMatch = line.match(
    /(?:medicines?|medications?)(?:\s+(?:on|for|from|in|at|during)\s+[^:]+?)?\s+(?:is|are|was|were)\s+(.+)/i
  );
  if (medicineIsMatch?.[1]) {
    return splitMedicineList(
      stripTrailingClinicalContext(medicineIsMatch[1])
    ).map(stripMedicineSentenceWrapper);
  }

  const actionVerbMatch = line.match(
    /\b(?:prescribed|taking|takes|started|given|includes?)\s+(.+)/i
  );
  if (actionVerbMatch?.[1]) {
    const candidate = stripTrailingClinicalContext(actionVerbMatch[1]);
    if (
      candidate &&
      !LAB_VALUE_NOISE_RE.test(candidate) &&
      DOSAGE_PATTERN_RE.test(candidate)
    ) {
      return splitMedicineList(candidate).map(stripMedicineSentenceWrapper);
    }
  }

  // Match standalone or sentence-embedded dosage patterns (even inside long prose)
  if (
    DOSAGE_PATTERN_RE.test(line) &&
    !/\ballerg(?:y|ic|ies)|anaphylaxis\b/i.test(line) &&
    !LAB_VALUE_NOISE_RE.test(line)
  ) {
    const withoutSubject = stripMedicineSentenceWrapper(line);
    const trimmedContext = stripTrailingClinicalContext(withoutSubject);
    if (trimmedContext && trimmedContext.length <= 180) {
      return splitMedicineList(trimmedContext).map(
        stripMedicineSentenceWrapper
      );
    }

    const tokenMatches = line.match(
      /(?:(?:TAB|CAP|SYR|INJ)\.?\s+)?[A-Z][A-Za-z0-9-]+(?:\s+[A-Za-z0-9-]+){0,3}\s+(?:-\s*)?\d+(?:\.\d+)?\s*(?:mg|mcg|ml|Morning|Afternoon|Night)(?:[^\n;]*?(?:Days?|OD|BD|TDS|QID|HS|SOS|Before\s+Food|After\s+Food|\([^)]+\)))?/gi
    );
    if (tokenMatches && tokenMatches.length > 0) {
      return tokenMatches
        .map((m) => stripMedicineSentenceWrapper(m))
        .filter((m) => m && !PLACEHOLDER_ITEM_RE.test(m));
    }
  }

  return [];
}

export interface TimelineExtractorExtras {
  extraAllergies?: string[];
  extraMedicines?: string[];
  extraNotes?: string[];
}

export function extractPatientTimelineSummary(
  completeHistory: string | null,
  records: MemoryRecordItem[],
  savedAllergies?: string[],
  extras?: TimelineExtractorExtras
): { allergies: string[]; medicines: string[]; stoppedMedicines: string[] } {
  const extractedAllergies: string[] = [...(savedAllergies ?? [])];
  const extractedMedicines: string[] = [];
  const stoppedMedicines: string[] = [];

  const candidateInputs: string[] = [];
  if (completeHistory) {
    candidateInputs.push(completeHistory);
  }
  for (const rec of records) {
    if (rec.text) candidateInputs.push(rec.text);
  }
  for (const note of extras?.extraNotes ?? []) {
    if (note) candidateInputs.push(note);
  }

  for (const input of candidateInputs) {
    for (const segment of splitCandidateSegments(input)) {
      if (!segment || /nothing is known/i.test(segment)) continue;

      extractedAllergies.push(...extractAllergiesFromLine(segment));
      stoppedMedicines.push(...extractStoppedMedicinesFromLine(segment));
      extractedMedicines.push(...extractActiveMedicinesFromLine(segment));
    }
  }

  const allergies = mergeUniqueAllergies(
    extractedAllergies,
    extras?.extraAllergies ?? []
  );

  const medicines = mergeUniqueClinicalItems(
    extractedMedicines,
    extras?.extraMedicines ?? [],
    stoppedMedicines
  );

  return { allergies, medicines, stoppedMedicines };
}

function formatSnapshotDate(rawDate: string | null, language: Language): string | null {
  if (!rawDate) return null;
  const isoMatch = rawDate.match(/\d{4}-\d{2}-\d{2}/);
  if (!isoMatch) return null;
  const parsed = new Date(`${isoMatch[0]}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoMatch[0];
  return new Intl.DateTimeFormat(language === "bn" ? "bn-IN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function extractDiagnosisFromSegment(seg: string): string | null {
  if (BREAK_GLASS_AUDIT_RE.test(seg)) return null;
  if (/\b(?:medicines?|medications?|lab\s*tests?|allerg(?:y|ies))\s*[:\-–]/i.test(seg)) {
    return null;
  }

  const patterns = [
    /\bDiagnosis\s*[:\-–]\s*(.+)/i,
    /\bdiagnosis(?:\s+(?:on|for|from|in|at|during)\s+[^:]+?)?\s+(?:is|are|was|were)\s+(.+)/i,
    /\b(?:visit(?:\s+record)?|record|summary|entry)\s+lists?\s+(?:the\s+diagnosis\s+as\s+)?(.+?)(?:\s+as\s+(?:the\s+)?diagnosis|\s+(?:for|on|at)\s+(?:medicines?|labs?|\d{4}-\d{2}-\d{2})|$)/i,
    /\b(?:diagnosed\s+with|assessment\s*[:\-–]|visited\s+for|presented\s+with)\s+(.+)/i,
  ];

  for (const pattern of patterns) {
    const match = seg.match(pattern);
    if (match?.[1]) {
      const cleaned = cleanExtractedFragment(
        match[1]
          .replace(/^the\s+diagnosis\s+(?:is|was|as)\s+/i, "")
          .replace(/\s+as\s+(?:the\s+)?diagnosis$/i, "")
      );
      if (
        cleaned &&
        !PLACEHOLDER_ITEM_RE.test(cleaned) &&
        !DOSAGE_PATTERN_RE.test(cleaned)
      ) {
        return cleaned;
      }
    }
  }

  return null;
}

function extractLabResultsFromSegment(seg: string): string | null {
  if (BREAK_GLASS_AUDIT_RE.test(seg)) return null;
  const labMatch =
    seg.match(
      /\bLab\s*Tests?(?:\s+Done)?(?:\s*\([^)]*\))?\s*[:\-–]\s*(.+)/i
    ) ??
    seg.match(
      /\b(?:recent\s+labs?|lab\s*results?|test\s+results?)(?:\s+(?:on|from|for)\s+[^:]+?)?\s*(?:is|are|was|were|showed|:)\s*(.+)/i
    );

  if (labMatch?.[1]) {
    const formatted = cleanExtractedFragment(labMatch[1]).replace(
      /\s*\(([^)]+)\)$/,
      (_, inner: string) =>
        /\b(?:wbc|hb|rbc|platelet|normal|abnormal|mg|g\/dL|uL)\b/i.test(inner)
          ? ` — ${inner}`
          : ` (${inner})`
    );
    return formatted && !PLACEHOLDER_ITEM_RE.test(formatted) ? formatted : null;
  }

  if (
    /\b(?:CBC\s+Blood\s+Test|HbA1c|Lipid\s+Profile|Chest\s+X-?Ray)\b/i.test(seg) &&
    !/\bDiagnosis\s*[:\-–]/i.test(seg) &&
    !/\bMedicines?\s*[:\-–]/i.test(seg)
  ) {
    const formatted = cleanExtractedFragment(
      seg
        .replace(/^(?:you\s+had|recorded(?:\s+that)?)\s+/i, "")
        .replace(/\s*\(([^)]+)\)$/, (_, inner: string) =>
          /\b(?:wbc|hb|rbc|platelet|normal|abnormal|mg|g\/dL|uL)\b/i.test(inner)
            ? ` — ${inner}`
            : ` (${inner})`
        )
    );
    return formatted && !PLACEHOLDER_ITEM_RE.test(formatted) ? formatted : null;
  }

  return null;
}

function extractClinicalDateFromText(text: string): string | null {
  const cleaned = cleanClinicalText(text);
  const match = cleaned.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  return match?.[1] ?? null;
}

function extractHospitalFromText(text: string): string | null {
  const cleaned = cleanClinicalText(text);
  const recordHeaderMatch = cleaned.match(
    /Hospital\s+Visit\s+Record\s*\(\d{4}-\d{2}-\d{2}\s+at\s+([^)]+)\)/i
  );
  if (recordHeaderMatch?.[1]) return recordHeaderMatch[1].trim();

  const labHeaderMatch = cleaned.match(
    /Lab\s+Tests\s+Done\s*\(([^,)]+),\s*\d{4}-\d{2}-\d{2}\)/i
  );
  if (labHeaderMatch?.[1]) return labHeaderMatch[1].trim();

  const atMatch = cleaned.match(
    /\bat\s+([A-Z][A-Za-z0-9.\s]+?(?:Hospital|Medical\s+College|Clinic|OPD))/
  );
  return atMatch?.[1]?.trim() ?? null;
}

function formatEnglishList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function formatLabNarrativeClause(labResults: string, language: Language): string {
  const dashSplit = labResults.split(/\s+—\s+/);
  if (dashSplit.length === 2) {
    const [testName, values] = dashSplit;
    const readableValues = values.replace(/,\s+/g, language === "bn" ? " এবং " : " and ");
    return language === "bn"
      ? `${testName} রিপোর্টে ${readableValues} পাওয়া গেছে`
      : `your ${testName} showed ${readableValues}`;
  }
  return language === "bn"
    ? `ল্যাব রিপোর্টে ${labResults} পাওয়া গেছে`
    : `your lab test noted ${labResults}`;
}

function extractAdviceFromSegment(seg: string): string | null {
  const structuredMatch = seg.match(
    /\b(?:Advice\s+Given(?:\s*&\s*Follow[-\s]?Up)?|Doctor'?s\s+Advice|Diet(?:\s*\/\s*Lifestyle)?\s+Advice|Lifestyle\s+Advice|Precautions|Advice)\s*[:\-–]\s*(.+)/i
  );
  if (structuredMatch?.[1]) {
    const cleaned = cleanExtractedFragment(structuredMatch[1]);
    return cleaned && !PLACEHOLDER_ITEM_RE.test(cleaned) ? cleaned : null;
  }

  const followUpLabelMatch = seg.match(
    /\bFollow[-\s]?Up(?:\s+Date)?\s*[:\-–]\s*(.+)/i
  );
  if (followUpLabelMatch?.[1]) {
    const cleaned = cleanExtractedFragment(followUpLabelMatch[1]);
    if (cleaned && !PLACEHOLDER_ITEM_RE.test(cleaned)) {
      return `Follow up: ${cleaned}`;
    }
  }

  const naturalAdviceMatch = seg.match(
    /\b(?:was\s+)?(?:advised|recommended|counselled|counseled)(?:\s+to)?\s+(.+)/i
  );
  if (naturalAdviceMatch?.[1]) {
    const cleaned = cleanExtractedFragment(naturalAdviceMatch[1]);
    return cleaned && !PLACEHOLDER_ITEM_RE.test(cleaned) ? cleaned : null;
  }

  if (/\bfollow[-\s]?up\s+(?:is\s+)?(?:scheduled|advised|on|after)\b/i.test(seg)) {
    const cleaned = cleanExtractedFragment(seg);
    return cleaned && !PLACEHOLDER_ITEM_RE.test(cleaned) ? cleaned : null;
  }

  return null;
}

function mergeAdviceParts(parts: string[]): string | null {
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const raw of parts) {
    const trimmed = raw.trim();
    if (!trimmed || PLACEHOLDER_ITEM_RE.test(trimmed)) continue;
    const norm = trimmed.toLowerCase().replace(/[.\s]+$/g, "");
    if (
      seen.has(norm) ||
      Array.from(seen).some((existing) => existing.includes(norm))
    ) {
      continue;
    }
    seen.add(norm);
    unique.push(trimmed);
  }

  if (unique.length === 0) return null;
  return unique
    .map((p, idx) =>
      idx < unique.length - 1 && !/[.!?।]$/.test(p) ? `${p}.` : p
    )
    .join(" ");
}

export interface HealthStoryData {
  visitDate: string | null;
  visitDateIso: string | null;
  hospitalName: string | null;
  diagnosis: string | null;
  medicines: string[];
  labResults: string | null;
  allergies: string[];
  advice: string | null;
  narrativeParagraph: string | null;
  hasContent: boolean;
}

export function extractHealthStory(
  completeHistory: string | null,
  records: MemoryRecordItem[],
  timelineSummary: { allergies: string[]; medicines: string[]; stoppedMedicines: string[] },
  language: Language,
  optimistic?: {
    diagnosis?: string;
    labTests?: string;
    visitDate?: string;
    hospitalName?: string;
    advice?: string;
  }
): HealthStoryData {
  const rawMemoryText =
    completeHistory && !/nothing is known/i.test(completeHistory)
      ? completeHistory
      : null;
  const cleanedSummary = rawMemoryText ? cleanClinicalText(rawMemoryText) : "";

  const sortedRecords = [...records]
    .filter((r) => !/^\s*\[Patient Profile\]/i.test(r.text))
    .sort((a, b) => {
      const dateA = extractClinicalDateFromText(a.text) || a.learned_at || a.said_at || "";
      const dateB = extractClinicalDateFromText(b.text) || b.learned_at || b.said_at || "";
      return dateB.localeCompare(dateA) || b.id - a.id;
    });

  let diagnosis: string | null = optimistic?.diagnosis?.trim()
    ? cleanClinicalText(optimistic.diagnosis)
    : null;
  let diagnosisDateIso: string | null = diagnosis
    ? optimistic?.visitDate?.trim() || null
    : null;
  let labResults: string | null = optimistic?.labTests?.trim()
    ? cleanClinicalText(optimistic.labTests).replace(
        /\s*\(([^)]+)\)$/,
        (_, inner: string) =>
          /\b(?:wbc|hb|rbc|platelet|normal|abnormal|mg|g\/dL|uL)\b/i.test(inner)
            ? ` — ${inner}`
            : ` (${inner})`
      )
    : null;
  let hospitalName: string | null = optimistic?.hospitalName?.trim() || null;
  const adviceParts: string[] = [];
  if (optimistic?.advice?.trim()) {
    adviceParts.push(cleanClinicalText(optimistic.advice));
  }

  const allSources = [
    ...sortedRecords.map((r) => ({
      text: cleanClinicalText(r.text),
      date:
        extractClinicalDateFromText(r.text) ||
        (r.learned_at ? String(r.learned_at).slice(0, 10) : null) ||
        (r.said_at ? String(r.said_at).slice(0, 10) : null),
    })),
    ...(cleanedSummary
      ? [
          {
            text: cleanedSummary,
            date: extractClinicalDateFromText(cleanedSummary),
          },
        ]
      : []),
  ];

  for (const source of allSources) {
    if (!hospitalName) {
      hospitalName = extractHospitalFromText(source.text);
    }
    for (const seg of splitCandidateSegments(source.text)) {
      if (!diagnosis) {
        const extractedDiag = extractDiagnosisFromSegment(seg);
        if (extractedDiag) {
          diagnosis = extractedDiag;
          diagnosisDateIso =
            extractClinicalDateFromText(seg) ?? source.date;
        }
      }
      if (!labResults) {
        const extractedLab = extractLabResultsFromSegment(seg);
        if (extractedLab) {
          labResults = extractedLab;
        }
      }
      const extractedAdvice = extractAdviceFromSegment(seg);
      if (extractedAdvice) {
        adviceParts.push(extractedAdvice);
      }
    }
  }

  const advice = mergeAdviceParts(adviceParts);

  const clinicalDates: string[] = [];
  if (optimistic?.visitDate && /^\d{4}-\d{2}-\d{2}$/.test(optimistic.visitDate)) {
    clinicalDates.push(optimistic.visitDate);
  }
  if (diagnosisDateIso && /^\d{4}-\d{2}-\d{2}$/.test(diagnosisDateIso)) {
    clinicalDates.push(diagnosisDateIso);
  }
  for (const rec of sortedRecords) {
    const inlineClinicalDate = extractClinicalDateFromText(rec.text);
    if (inlineClinicalDate) clinicalDates.push(inlineClinicalDate);
  }
  if (cleanedSummary) {
    const summaryClinicalDate = extractClinicalDateFromText(cleanedSummary);
    if (summaryClinicalDate) clinicalDates.push(summaryClinicalDate);
  }

  const fallbackDates = sortedRecords
    .map((r) => (r.said_at || r.learned_at || "").slice(0, 10))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));

  const visitDateIso =
    clinicalDates.sort().reverse()[0] ?? fallbackDates.sort().reverse()[0] ?? null;
  const visitDate = formatSnapshotDate(visitDateIso, language);

  const medicines = timelineSummary.medicines;
  const allergies = timelineSummary.allergies;
  const hasContent =
    Boolean(diagnosis) ||
    medicines.length > 0 ||
    Boolean(labResults) ||
    allergies.length > 0 ||
    Boolean(advice) ||
    Boolean(visitDate);

  let narrativeParagraph: string | null = null;
  if (hasContent) {
    const sentences: string[] = [];
    if (language === "bn") {
      if (visitDate && diagnosis) {
        sentences.push(`${visitDate} তারিখে আপনি "${diagnosis}"-এর জন্য একটি ভিজিট রেকর্ড করেছেন।`);
      } else if (diagnosis) {
        sentences.push(`আপনার নথিভুক্ত রোগ নির্ণয় হলো: ${diagnosis}।`);
      } else if (visitDate) {
        sentences.push(`${visitDate} তারিখে আপনার একটি হাসপাতাল বা ক্লিনিক ভিজিট রেকর্ড করা হয়েছে।`);
      }

      if (medicines.length > 0 && labResults) {
        sentences.push(
          `আপনার নির্ধারিত ওষুধের মধ্যে রয়েছে ${medicines.join(" এবং ")}, আর ${formatLabNarrativeClause(labResults, "bn")}।`
        );
      } else if (medicines.length > 0) {
        sentences.push(`আপনার চলমান ওষুধের মধ্যে রয়েছে ${medicines.join(" এবং ")}।`);
      } else if (labResults) {
        sentences.push(`সাম্প্রতিক ${formatLabNarrativeClause(labResults, "bn")}।`);
      }

      if (allergies.length > 0) {
        sentences.push(
          `ভবিষ্যতে ডাক্তাররা যেন এড়িয়ে চলেন সেজন্য আপনার প্রোফাইলে ${allergies.join(", ")} অ্যালার্জি চিহ্নিত করা আছে।`
        );
      }

      if (advice) {
        sentences.push(
          `ডাক্তারের পরামর্শ: ${advice}${/[.।]$/.test(advice) ? "" : "।"}`
        );
      }
    } else {
      if (visitDate && diagnosis) {
        sentences.push(`On ${visitDate}, you recorded a visit for ${diagnosis}.`);
      } else if (diagnosis) {
        sentences.push(`Your recorded condition is ${diagnosis}.`);
      } else if (visitDate) {
        sentences.push(`On ${visitDate}, you recorded a hospital or clinic visit.`);
      }

      if (medicines.length > 0 && labResults) {
        sentences.push(
          `Your prescribed medicines include ${formatEnglishList(medicines)}, and ${formatLabNarrativeClause(labResults, "en")}.`
        );
      } else if (medicines.length > 0) {
        sentences.push(
          `Your prescribed medicines include ${formatEnglishList(medicines)}.`
        );
      } else if (labResults) {
        sentences.push(`Recent testing noted ${formatLabNarrativeClause(labResults, "en")}.`);
      }

      if (allergies.length > 0) {
        sentences.push(
          `${formatEnglishList(allergies)} ${allergies.length === 1 ? "is" : "are"} flagged on your profile so future doctors avoid it.`
        );
      }

      if (advice) {
        sentences.push(
          `Doctor's advice: ${advice}${/[.!?]$/.test(advice) ? "" : "."}`
        );
      }
    }
    narrativeParagraph = sentences.join(" ");
  }

  return {
    visitDate,
    visitDateIso,
    hospitalName,
    diagnosis,
    medicines,
    labResults,
    allergies,
    advice,
    narrativeParagraph,
    hasContent,
  };
}

export interface LiveAllergyClashMatch {
  drugName: string;
  recordedAllergy: string;
  alternativeSuggestionEn: string;
  alternativeSuggestionBn: string;
}

interface AllergyCrossRule {
  allergyTriggers: string[];
  clashingDrugs: string[];
  alternativeEn: string;
  alternativeBn: string;
}

const ALLERGY_CLASS_RULES: AllergyCrossRule[] = [
  {
    allergyTriggers: [
      "penicillin",
      "beta-lactam",
      "beta lactam",
      "amoxicillin",
      "ampicillin",
      "augmentin",
      "piperacillin",
    ],
    clashingDrugs: [
      "amoxicillin",
      "ampicillin",
      "augmentin",
      "piperacillin",
      "penicillin",
      "amoxiclav",
      "cloxacillin",
      "flucloxacillin",
      "tazobactam",
    ],
    alternativeEn:
      "Consider a non-beta-lactam alternative such as Azithromycin.",
    alternativeBn:
      "পেনিসিলিন-মুক্ত বিকল্প হিসেবে Azithromycin-এর মতো ওষুধ বিবেচনা করুন।",
  },
  {
    allergyTriggers: [
      "sulfa",
      "sulfonamide",
      "sulfamethoxazole",
      "bactrim",
      "cotrimoxazole",
      "co-trimoxazole",
    ],
    clashingDrugs: [
      "sulfamethoxazole",
      "bactrim",
      "cotrimoxazole",
      "co-trimoxazole",
      "sulfa",
      "septran",
      "sulfasalazine",
    ],
    alternativeEn:
      "Consider a non-sulfonamide alternative such as Nitrofurantoin if clinically appropriate.",
    alternativeBn:
      "সালফা-মুক্ত বিকল্প হিসেবে Nitrofurantoin বা উপযুক্ত অ্যান্টিবায়োটিক বিবেচনা করুন।",
  },
  {
    allergyTriggers: [
      "nsaid",
      "aspirin",
      "ibuprofen",
      "diclofenac",
      "naproxen",
    ],
    clashingDrugs: [
      "ibuprofen",
      "diclofenac",
      "naproxen",
      "aspirin",
      "aceclofenac",
      "ketorolac",
      "piroxicam",
      "indomethacin",
    ],
    alternativeEn:
      "Consider Paracetamol (Acetaminophen) for fever or pain relief instead of NSAIDs.",
    alternativeBn:
      "ব্যথা বা জ্বরের জন্য NSAID-এর বদলে Paracetamol বিবেচনা করুন।",
  },
];

const GENERIC_ALLERGY_STOPWORDS = new Set([
  "allergy",
  "allergic",
  "allergies",
  "severe",
  "mild",
  "moderate",
  "anaphylaxis",
  "reaction",
  "rash",
  "hives",
  "risk",
  "drug",
  "known",
  "recorded",
  "sensitivity",
]);

function escapeRegexLiteral(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const NON_DRUG_FUZZY_STOPWORDS = new Set([
  "morning",
  "afternoon",
  "evening",
  "night",
  "before",
  "after",
  "empty",
  "stomach",
  "water",
  "bedtime",
  "tablet",
  "tablets",
  "capsule",
  "capsules",
  "syrup",
  "drops",
  "cream",
  "ointment",
  "injection",
  "daily",
  "twice",
  "thrice",
  "weeks",
  "months",
  "medicine",
  "medicines",
  "follow",
  "advice",
  "severe",
  "allergy",
  "patient",
]);

/**
 * Computes classic Levenshtein edit distance between two lowercase strings.
 */
function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (a === b) return 0;

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j += 1) {
      const cost = chA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const swap = prev;
    prev = curr;
    curr = swap;
  }

  return prev[n];
}

function findMatchedDrugLabel(input: string, keyword: string): string | null {
  const re = new RegExp(`\\b${escapeRegexLiteral(keyword)}\\b`, "i");
  const exactMatch = input.match(re);
  if (exactMatch?.[0]) {
    return exactMatch[0];
  }

  // Lightweight Levenshtein fuzzy match (<= 2) for misspelled drug names
  const keywordNormalized = keyword.toLowerCase().replace(/[^a-z]/g, "");
  if (keywordNormalized.length < 5) {
    return null;
  }

  const candidateMatches = input.match(/[A-Za-z][A-Za-z-]{3,}[A-Za-z]/g) ?? [];
  for (const rawCandidate of candidateMatches) {
    const candidateNormalized = rawCandidate
      .toLowerCase()
      .replace(/[^a-z]/g, "");
    if (
      candidateNormalized.length < 5 ||
      NON_DRUG_FUZZY_STOPWORDS.has(candidateNormalized)
    ) {
      continue;
    }

    const maxDistance =
      Math.min(candidateNormalized.length, keywordNormalized.length) >= 6
        ? 2
        : 1;
    if (
      Math.abs(candidateNormalized.length - keywordNormalized.length) >
      maxDistance
    ) {
      continue;
    }

    if (
      levenshteinDistance(candidateNormalized, keywordNormalized) <= maxDistance
    ) {
      return rawCandidate;
    }
  }

  return null;
}

/**
 * Checks medicines being typed by a clinician in real time against known patient allergies
 * using both direct keyword matching and cross-reactivity drug class rules.
 */
export function detectLiveAllergyClashes(
  medicinesInput: string,
  knownAllergies: string[]
): LiveAllergyClashMatch[] {
  const input = medicinesInput.trim();
  if (!input || knownAllergies.length === 0) return [];

  const matches: LiveAllergyClashMatch[] = [];
  const seenKeys = new Set<string>();

  for (const allergy of knownAllergies) {
    const allergyTrimmed = allergy.trim();
    if (!allergyTrimmed || PLACEHOLDER_ITEM_RE.test(allergyTrimmed)) continue;
    const allergyLower = allergyTrimmed.toLowerCase();

    // 1. Check cross-reactivity rules
    for (const rule of ALLERGY_CLASS_RULES) {
      const triggered = rule.allergyTriggers.some((trigger) =>
        allergyLower.includes(trigger)
      );
      if (!triggered) continue;

      for (const drug of rule.clashingDrugs) {
        const matchedToken = findMatchedDrugLabel(input, drug);
        if (!matchedToken) continue;

        const key = `${matchedToken.toLowerCase()}::${allergyLower}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        matches.push({
          drugName: matchedToken,
          recordedAllergy: allergyTrimmed,
          alternativeSuggestionEn: rule.alternativeEn,
          alternativeSuggestionBn: rule.alternativeBn,
        });
      }
    }

    // 2. Direct keyword fallback for any other recorded allergen (e.g., Codeine, Latex, Cephalexin)
    const tokens = allergyTrimmed
      .replace(/[()]/g, " ")
      .split(/[\s,;/]+/)
      .map((t) => t.trim())
      .filter(
        (t) =>
          t.length >= 4 && !GENERIC_ALLERGY_STOPWORDS.has(t.toLowerCase())
      );

    for (const token of tokens) {
      const matchedToken = findMatchedDrugLabel(input, token);
      if (!matchedToken) continue;

      const key = `${matchedToken.toLowerCase()}::${allergyLower}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      matches.push({
        drugName: matchedToken,
        recordedAllergy: allergyTrimmed,
        alternativeSuggestionEn:
          "Avoid prescribing this agent and select a non-cross-reactive alternative.",
        alternativeSuggestionBn:
          "এই ওষুধটি এড়িয়ে চলুন এবং নিরাপদ বিকল্প ওষুধ নির্বাচন করুন।",
      });
    }
  }

  return matches;
}

export interface ParsedLabDuplicateInfo {
  daysAgo: number;
  clinicName: string | null;
  isoDate: string;
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function padTwoDigits(n: number): string {
  return String(n).padStart(2, "0");
}

function extractFlexibleIsoDate(text: string): string | null {
  const direct = extractClinicalDateFromText(text);
  if (direct) return direct;

  const cleaned = cleanClinicalText(text);

  // Month DD, YYYY (e.g., Dec 16, 2026)
  const mdyMatch = cleaned.match(
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2}),?\s+(\d{4})\b/i
  );
  if (mdyMatch) {
    const monthNum = MONTH_NAME_MAP[mdyMatch[1].toLowerCase()];
    const day = Number(mdyMatch[2]);
    const year = Number(mdyMatch[3]);
    if (monthNum && day >= 1 && day <= 31) {
      return `${year}-${padTwoDigits(monthNum)}-${padTwoDigits(day)}`;
    }
  }

  // DD Month YYYY (e.g., 16 Dec 2026)
  const dmyWordMatch = cleaned.match(
    /\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?),?\s+(\d{4})\b/i
  );
  if (dmyWordMatch) {
    const day = Number(dmyWordMatch[1]);
    const monthNum = MONTH_NAME_MAP[dmyWordMatch[2].toLowerCase()];
    const year = Number(dmyWordMatch[3]);
    if (monthNum && day >= 1 && day <= 31) {
      return `${year}-${padTwoDigits(monthNum)}-${padTwoDigits(day)}`;
    }
  }

  // DD-MM-YYYY or DD/MM/YYYY
  const dmyNumMatch = cleaned.match(/\b(\d{2})[-/](\d{2})[-/](\d{4})\b/);
  if (dmyNumMatch) {
    const day = Number(dmyNumMatch[1]);
    const month = Number(dmyNumMatch[2]);
    const year = Number(dmyNumMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${padTwoDigits(month)}-${padTwoDigits(day)}`;
    }
  }

  return null;
}

function extractFlexibleClinicName(text: string): string | null {
  const existing = extractHospitalFromText(text);
  if (existing) return existing;

  const cleaned = cleanClinicalText(text);
  const parenClinicDateMatch = cleaned.match(
    /\(([A-Z][A-Za-z0-9.&'\s-]+?),\s*(?:\d{4}-\d{2}-\d{2}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}|\d{2}[-/]\d{2}[-/]\d{4})\)/
  );
  if (parenClinicDateMatch?.[1]) {
    return parenClinicDateMatch[1].trim();
  }

  const dashClinicDateMatch = cleaned.match(
    /(?:—|–|-\s+)\s*([A-Z][A-Za-z0-9.&'\s-]+?),\s*(?:\d{4}-\d{2}-\d{2}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}|\d{2}[-/]\d{2}[-/]\d{4})/
  );
  if (dashClinicDateMatch?.[1]) {
    return dashClinicDateMatch[1].trim();
  }

  const atInstitutionMatch = cleaned.match(
    /\bat\s+([A-Z][A-Za-z0-9.&'\s-]+?(?:Hospital|Medical\s+College|Clinic|OPD|Centre|Center|Lab|Diagnostics|Polyclinic))\b/
  );
  if (atInstitutionMatch?.[1]) {
    return atInstitutionMatch[1].trim();
  }

  return null;
}

function computeDaysAgoFromIso(isoDate: string): number | null {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const testDate = new Date(year, month - 1, day);
  if (Number.isNaN(testDate.getTime())) return null;

  const now = new Date();
  const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (todayLocal.getTime() - testDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diffDays >= 0 ? diffDays : null;
}

/**
 * Extracts lab completion date, clinic/hospital name, and elapsed days from a
 * briefing lab string, falling back to matching stored memory records if needed.
 */
export function parseLabDuplicateMetadata(
  labText: string,
  memoryRecords: MemoryRecordItem[] = []
): ParsedLabDuplicateInfo | null {
  const trimmed = labText.trim();
  if (!trimmed || PLACEHOLDER_ITEM_RE.test(trimmed)) return null;

  let isoDate = extractFlexibleIsoDate(trimmed);
  let clinicName = extractFlexibleClinicName(trimmed);

  if ((!isoDate || !clinicName) && memoryRecords.length > 0) {
    const labKeywords = trimmed
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(
        (tok) =>
          tok.length >= 3 &&
          ![
            "test",
            "tests",
            "blood",
            "done",
            "hospital",
            "clinic",
            "medical",
            "college",
            "normal",
            "report",
            "recent",
          ].includes(tok)
      );

    let bestRecord: MemoryRecordItem | null = null;
    let bestScore = 0;

    for (const rec of memoryRecords) {
      const lower = rec.text.toLowerCase();
      let score = 0;
      for (const tok of labKeywords) {
        if (lower.includes(tok)) score += 2;
      }
      if (/lab\s*tests?(?:\s+done)?/i.test(rec.text)) score += 1;
      if (score > bestScore) {
        bestScore = score;
        bestRecord = rec;
      }
    }

    if (bestRecord && bestScore >= 2) {
      if (!isoDate) {
        const recFallbackDate =
          (bestRecord.said_at ? String(bestRecord.said_at).slice(0, 10) : null) ||
          (bestRecord.learned_at
            ? String(bestRecord.learned_at).slice(0, 10)
            : null);
        isoDate =
          extractFlexibleIsoDate(bestRecord.text) ||
          (recFallbackDate && /^\d{4}-\d{2}-\d{2}$/.test(recFallbackDate)
            ? recFallbackDate
            : null);
      }
      if (!clinicName) {
        clinicName = extractFlexibleClinicName(bestRecord.text);
      }
    }
  }

  if (!isoDate) return null;
  const daysAgo = computeDaysAgoFromIso(isoDate);
  if (daysAgo === null) return null;

  return {
    daysAgo,
    clinicName,
    isoDate,
  };
}

export interface GroupedVisitRecord {
  groupKey: string;
  dateIso: string | null;
  formattedDate: string;
  hospitalName: string | null;
  sourceKind: "doctor" | "patient" | "emergency" | null;
  doctorName?: string;
  isBreakGlassAudit: boolean;
  recordIds: number[];
  diagnosis: string | null;
  medicines: string[];
  labResults: string | null;
  allergies: string[];
  advice: string | null;
  extraNotes: string[];
  primaryRecordId: number;
  editSummaryText: string;
}

function extractVisitIdFromText(text: string): string | null {
  const refMatch = text.match(/\bRef\s+(VIS-[A-Z0-9-]+)\b/i);
  if (refMatch?.[1]) return refMatch[1].toUpperCase();

  const idMatch = text.match(/\bVisit\s*ID\s*:\s*([A-Z0-9_-]+)\b/i);
  if (idMatch?.[1]) return idMatch[1].toUpperCase();

  return null;
}

export function groupVisitHistoryByDate(
  records: MemoryRecordItem[],
  language: Language
): GroupedVisitRecord[] {
  const buckets = new Map<
    string,
    {
      dateIso: string | null;
      items: MemoryRecordItem[];
    }
  >();

  for (const rec of records) {
    if (/^\s*\[Patient Profile\]/i.test(rec.text)) continue;

    const clinicalDate = extractClinicalDateFromText(rec.text);
    const fallbackDate =
      (rec.said_at ? String(rec.said_at).slice(0, 10) : null) ||
      (rec.learned_at ? String(rec.learned_at).slice(0, 10) : null);
    const dateIso =
      clinicalDate ||
      (fallbackDate && /^\d{4}-\d{2}-\d{2}$/.test(fallbackDate)
        ? fallbackDate
        : null);
    const visitId = extractVisitIdFromText(rec.text);
    const hospitalSlug = extractHospitalFromText(rec.text)?.toLowerCase();

    let key: string;
    if (BREAK_GLASS_AUDIT_RE.test(rec.text)) {
      key = `audit-${rec.id}`;
    } else if (visitId) {
      key = `${dateIso ?? "undated"}::${visitId}`;
    } else if (/Hospital\s+Visit\s+Record/i.test(rec.text)) {
      key = `${dateIso ?? "undated"}::${hospitalSlug || "visit"}::rec-${rec.id}`;
    } else {
      key = `${dateIso ?? "undated"}::${hospitalSlug || "shared"}`;
    }

    const bucket = buckets.get(key) ?? { dateIso, items: [] };
    bucket.items.push(rec);
    buckets.set(key, bucket);
  }

  const groups: GroupedVisitRecord[] = [];

  for (const [groupKey, bucket] of buckets.entries()) {
    let sourceKind: "doctor" | "patient" | "emergency" | null = null;
    let doctorName: string | undefined;
    let isBreakGlassAudit = false;
    let hospitalName: string | null = null;
    let diagnosis: string | null = null;
    let labResults: string | null = null;
    const rawAllergies: string[] = [];
    const rawMedicines: string[] = [];
    const stoppedMeds: string[] = [];
    const adviceParts: string[] = [];
    const extraNotes: string[] = [];
    const recordIds = bucket.items.map((item) => item.id);
    let primaryRecordId = bucket.items[0]?.id ?? 0;

    for (const rec of bucket.items) {
      const parsed = parseMemorySourceTag(rec.text);
      if (parsed.sourceKind === "emergency") {
        sourceKind = "emergency";
        isBreakGlassAudit = true;
      } else if (parsed.sourceKind === "doctor" && sourceKind !== "emergency") {
        sourceKind = "doctor";
        if (parsed.doctorName) doctorName = parsed.doctorName;
      } else if (
        parsed.sourceKind === "patient" &&
        sourceKind !== "doctor" &&
        sourceKind !== "emergency"
      ) {
        sourceKind = "patient";
      }

      if (!hospitalName) {
        hospitalName = extractHospitalFromText(rec.text);
      }

      const cleaned = cleanClinicalText(rec.text);
      const segments = splitCandidateSegments(cleaned);
      for (const seg of segments) {
        if (!seg || /^Hospital\s+Visit\s+Record/i.test(seg)) continue;

        const segAllergies = extractAllergiesFromLine(seg);
        const segStopped = extractStoppedMedicinesFromLine(seg);
        const segMeds = extractActiveMedicinesFromLine(seg);
        const segDiag: string | null = !diagnosis
          ? extractDiagnosisFromSegment(seg)
          : null;
        const segLab: string | null = !labResults
          ? extractLabResultsFromSegment(seg)
          : null;
        const segAdvice: string | null = extractAdviceFromSegment(seg);

        if (segAllergies.length > 0) rawAllergies.push(...segAllergies);
        if (segStopped.length > 0) stoppedMeds.push(...segStopped);
        if (segMeds.length > 0) {
          rawMedicines.push(...segMeds);
          primaryRecordId = rec.id;
        }
        if (segDiag) diagnosis = segDiag;
        if (segLab) labResults = segLab;
        if (segAdvice) adviceParts.push(segAdvice);

        if (
          segAllergies.length === 0 &&
          segStopped.length === 0 &&
          segMeds.length === 0 &&
          !segDiag &&
          !segLab &&
          !segAdvice &&
          !GENIFFY_META_RE.test(seg)
        ) {
          extraNotes.push(seg);
        }
      }
    }

    const allergies = mergeUniqueAllergies([], rawAllergies);
    const medicines = mergeUniqueClinicalItems([], rawMedicines, stoppedMeds);
    const advice = mergeAdviceParts(adviceParts);
    const uniqueNotes = mergeUniqueClinicalItems([], extraNotes);

    const formattedDate =
      formatSnapshotDate(bucket.dateIso, language) ??
      (language === "bn" ? "পূর্ববর্তী রেকর্ড" : "Recorded History");

    const editParts = [
      diagnosis ? `Diagnosis: ${diagnosis}` : null,
      medicines.length > 0 ? `Medicines: ${medicines.join("; ")}` : null,
      allergies.length > 0 ? `Allergies: ${allergies.join(", ")}` : null,
      labResults ? `Labs: ${labResults}` : null,
      advice ? `Advice: ${advice}` : null,
      ...uniqueNotes,
    ].filter(Boolean);

    groups.push({
      groupKey,
      dateIso: bucket.dateIso,
      formattedDate,
      hospitalName,
      sourceKind,
      doctorName,
      isBreakGlassAudit,
      recordIds,
      diagnosis,
      medicines,
      labResults,
      allergies,
      advice,
      extraNotes: uniqueNotes,
      primaryRecordId,
      editSummaryText: editParts.join(" · "),
    });
  }

  return groups.sort((a, b) =>
    (b.dateIso ?? "").localeCompare(a.dateIso ?? "")
  );
}

export const ROLE_UI_COPY: Record<
  Language,
  {
    patient: {
      timelineTitle: string;
      timelineSubtitle: string;
      refreshTimeline: string;
      loadingTimeline: string;
      knownAllergiesTitle: string;
      noAllergies: string;
      activeMedsTitle: string;
      noActiveMeds: string;
      visitHistoryTitle: string;
      noVisitsYet: string;
      summaryHeading: string;
      storyVisitDatePrefix: string;
      storyDiagnosisLabel: string;
      storyMedicinesLabel: string;
      storyLabsLabel: string;
      storyAllergiesLabel: string;
      storyAdviceLabel: string;
      storyNotRecorded: string;
      storyEmptyState: string;
      editInForm: string;
      immutableAudit: string;
      hideFromDoctors: string;
      hiddenFromDoctors: string;
      hiddenVisitNote: string;
      maskDoctorTitle: string;
      maskDoctorLabel: string;
      maskDoctorHelper: string;
      updateMedTitle: string;
      updateMedSubtitle: string;
      uploadTitle: string;
      uploadSubtitle: string;
      uploadScanBoxTitle: string;
      uploadScanBoxHint: string;
      uploadScanButton: string;
      uploadingScan: string;
      uploadDraftNotice: string;
      dateLabel: string;
      notesLabel: string;
      notesPlaceholder: string;
      medsLabel: string;
      medsPlaceholder: string;
      allergiesLabel: string;
      allergiesPlaceholder: string;
      labsLabel: string;
      labsPlaceholder: string;
      adviceLabel: string;
      advicePlaceholder: string;
      saveSlipButton: string;
      savingSlip: string;
      saveSlipSuccess: string;
      idCardSectionTitle: string;
      idCardSectionSubtitle: string;
      cardBadgeLabel: string;
      copyId: string;
      copied: string;
      cardFooterLine: string;
      saveIdCard: string;
      privacyConsentTitle: string;
      privacyConsentToggle: string;
      eraseTitle: string;
      eraseSubtitle: string;
      eraseButton: string;
      listenCarePlan: string;
      stopListening: string;
      speechUnsupported: string;
    };
    doctor: {
      briefingTitle: string;
      briefingSubtitle: string;
      generatingBriefing: string;
      refreshBriefing: string;
      askMemoryTitle: string;
      askMemoryPlaceholder: string;
      askMemoryButton: string;
      askMemorySearching: string;
      askMemoryAnswerLabel: string;
      askMemoryPrompts: string[];
      doneToday: string;
      doneOneDayAgo: string;
      doneDaysAgoPrefix: string;
      doneDaysAgoSuffix: string;
      atClinicPrefix: string;
      skipRepeatTest: string;
      clinicFieldLabel: string;
      reasonFieldLabel: string;
      reasonPlaceholder: string;
      severeAllergiesTitle: string;
      noSevereAllergies: string;
      activeMedsTitle: string;
      recentLabsTitle: string;
      pastContextTitle: string;
      logVisitTitle: string;
      logVisitSubtitle: string;
      clashCheckTitle: string;
      clashCheckSubtitle: string;
      clashInputPlaceholder: string;
      clashButton: string;
      checkingClash: string;
      redClashTitle: string;
      amberDuplicateTitle: string;
      clearClashTitle: string;
      clinicInputLabel: string;
      clinicPlaceholder: string;
      visitDateLabel: string;
      diagnosisLabel: string;
      diagnosisPlaceholder: string;
      medsLabel: string;
      medsPlaceholder: string;
      newAllergiesLabel: string;
      newAllergiesPlaceholder: string;
      labsOrderedLabel: string;
      labsOrderedPlaceholder: string;
      adviceLabel: string;
      advicePlaceholder: string;
      saveClinicalVisit: string;
      savingClinicalVisit: string;
      saveVisitSuccess: string;
      liveClashTitle: string;
      liveClashConflictWord: string;
      liveClashOverrideLabel: string;
      liveClashBlockedHint: string;
      emergencyBannerTitle: string;
      emergencyBannerSubtitle: string;
      emergencyReasonPrefix: string;
      emergencyAuditLoggedTag: string;
      emergencyRestrictedNote: string;
      emergencyCriticalLabel: string;
      scanRxButton: string;
      scanningRx: string;
      historyTitle: string;
      historySubtitle: string;
      readOnlyBadge: string;
      refreshHistory: string;
      loadingHistory: string;
      emptyHistory: string;
    };
  }
> = {
  en: {
    patient: {
      timelineTitle: "My Health Timeline",
      timelineSubtitle:
        "A plain-language view of your recorded allergies, current medicines, and clinic or uploaded visits.",
      refreshTimeline: "Refresh Timeline",
      loadingTimeline: "Loading your health timeline...",
      knownAllergiesTitle: "Known Allergies",
      noAllergies: "No known drug allergies recorded yet.",
      activeMedsTitle: "Active Medicines",
      noActiveMeds: "No active medicines listed yet.",
      visitHistoryTitle: "Chronological Visit History",
      noVisitsYet:
        "No medical visits saved yet. Upload a paper slip or have your doctor log a visit.",
      summaryHeading: "Your Health Story",
      storyVisitDatePrefix: "Latest visit",
      storyDiagnosisLabel: "Condition / Diagnosis",
      storyMedicinesLabel: "Medicines & Doses",
      storyLabsLabel: "Lab Tests & Results",
      storyAllergiesLabel: "Allergies Flagged",
      storyAdviceLabel: "Advice & Follow-Up",
      storyNotRecorded: "Not recorded yet",
      storyEmptyState:
        "Once you upload a paper slip or a doctor logs a visit, your health story will appear here.",
      editInForm: "Edit in Form",
      immutableAudit: "Immutable Audit",
      hideFromDoctors: "Hide from doctors",
      hiddenFromDoctors: "Hidden from doctors",
      hiddenVisitNote: "Hidden from Doctor Portal",
      maskDoctorTitle: "Doctor Name Privacy",
      maskDoctorLabel: "Mask previous doctor names from new doctors",
      maskDoctorHelper:
        "When ON, new doctors see Verified Clinician (Prior Hospital) instead of personal doctor names. You still see full doctor names here.",
      updateMedTitle: "Need to mark a medicine stopped?",
      updateMedSubtitle:
        "Pick an entry above or write a short note if you stopped a medicine or changed a dose.",
      uploadTitle: "Upload Paper Slip",
      uploadSubtitle:
        "Snap or upload a photo of an old prescription or lab report, review the extracted text, and save it to your timeline.",
      uploadScanBoxTitle: "Scan a Prescription or Lab Report Photo",
      uploadScanBoxHint:
        "Automatically extracts medicines, allergies, and lab tests so you can verify them before saving.",
      uploadScanButton: "Choose Photo",
      uploadingScan: "Reading photo...",
      uploadDraftNotice:
        "Fields below were filled from your photo. Please review them carefully before saving.",
      dateLabel: "Slip / Visit Date",
      notesLabel: "Health Issue or Notes (optional)",
      notesPlaceholder: "e.g., Fever check-up or routine blood sugar test",
      medsLabel: "Medicines & Doses",
      medsPlaceholder: "e.g., Metformin 500mg twice daily",
      allergiesLabel: "Known Allergies",
      allergiesPlaceholder: "e.g., Penicillin (causes rash)",
      labsLabel: "Lab Tests Done",
      labsPlaceholder: "e.g., CBC Blood Test — Normal",
      adviceLabel: "Doctor's Advice / Follow-Up (optional)",
      advicePlaceholder: "e.g., Avoid oily and spicy food. Follow up: 17-01-2020",
      saveSlipButton: "Save Paper Slip to My Record",
      savingSlip: "Saving to your record...",
      saveSlipSuccess: "Paper slip saved to your health timeline.",
      idCardSectionTitle: "Your Portable HealP ID Card",
      idCardSectionSubtitle:
        "Show this card at any clinic or hospital counter so doctors can request access with your OTP.",
      cardBadgeLabel: "PORTABLE HEALTH ID",
      copyId: "Copy ID",
      copied: "Copied",
      cardFooterLine: "Show this at any hospital",
      saveIdCard: "Save ID card",
      privacyConsentTitle: "Consent & Access Control",
      privacyConsentToggle:
        "I approve storing my medical timeline and sharing it only when I confirm access.",
      eraseTitle: "Erase My Medical Memory",
      eraseSubtitle:
        "Permanently deletes your entire timeline, saved slips, allergies, and profile from HealP.",
      eraseButton: "Erase my medical memory",
      listenCarePlan: "Listen",
      stopListening: "Stop",
      speechUnsupported: "Voice playback is not supported in this browser.",
    },
    doctor: {
      briefingTitle: "30-Second Clinical Briefing",
      briefingSubtitle:
        "Immediate longitudinal snapshot before prescribing or ordering new lab panels.",
      generatingBriefing: "Preparing 30-second briefing...",
      refreshBriefing: "Update Briefing",
      askMemoryTitle: "Ask Patient Memory",
      askMemoryPlaceholder:
        "Ask about allergies, past CBC labs, diabetes meds, or prior visits...",
      askMemoryButton: "Ask",
      askMemorySearching: "Searching memory...",
      askMemoryAnswerLabel: "Memory Answer",
      askMemoryPrompts: [
        "Any drug allergies?",
        "Last CBC lab values?",
        "Past diabetes meds?",
      ],
      doneToday: "Done today",
      doneOneDayAgo: "Done 1 day ago",
      doneDaysAgoPrefix: "Done",
      doneDaysAgoSuffix: "days ago",
      atClinicPrefix: "at",
      skipRepeatTest: "Skip repeat test",
      clinicFieldLabel: "Current Clinic / Hospital",
      reasonFieldLabel: "Reason for Today's Visit",
      reasonPlaceholder: "e.g., High fever and sore throat",
      severeAllergiesTitle: "SEVERE ALLERGIES",
      noSevereAllergies: "No severe allergies recorded.",
      activeMedsTitle: "Active Medications",
      recentLabsTitle: "Recent Lab Results (Duplicate Prevention)",
      pastContextTitle: "Key Past Visits & Clinical Context",
      logVisitTitle: "Log Clinical Visit",
      logVisitSubtitle:
        "Check proposed prescriptions or labs for clashes right before appending a doctor-verified record.",
      clashCheckTitle: "Live Allergy Clash & Duplicate Test Check",
      clashCheckSubtitle:
        "Verify new medicines (e.g., Amoxicillin vs. Penicillin) or lab panels (e.g., CBC) before saving.",
      clashInputPlaceholder: "e.g., Amoxicillin 500mg or CBC Blood Test",
      clashButton: "Check Before Saving",
      checkingClash: "Checking history...",
      redClashTitle: "ALLERGY CLASH DETECTED",
      amberDuplicateTitle: "RECENT DUPLICATE LAB ALERT",
      clearClashTitle: "NO CLASH OR DUPLICATE FOUND",
      clinicInputLabel: "Clinic / Hospital",
      clinicPlaceholder: "e.g., City General OPD",
      visitDateLabel: "Visit Date",
      diagnosisLabel: "Diagnosis / Clinical Assessment",
      diagnosisPlaceholder: "e.g., Acute Pharyngitis",
      medsLabel: "Medicines & Doses Prescribed",
      medsPlaceholder: "e.g., Azithromycin 500mg OD for 5 days",
      newAllergiesLabel: "New Allergies Observed",
      newAllergiesPlaceholder: "e.g., Penicillin (anaphylaxis risk)",
      labsOrderedLabel: "Lab Tests Ordered / Reviewed",
      labsOrderedPlaceholder: "e.g., CBC, CRP",
      adviceLabel: "Doctor's Advice / Follow-Up (optional)",
      advicePlaceholder: "e.g., Avoid oily and spicy food. Follow up: 17-01-2020",
      saveClinicalVisit: "Save Doctor-Verified Visit",
      savingClinicalVisit: "Saving clinical visit...",
      saveVisitSuccess: "Doctor-verified clinical visit saved.",
      liveClashTitle: "⚠️ CRITICAL ALLERGY CLASH DETECTED",
      liveClashConflictWord: "conflicts with",
      liveClashOverrideLabel:
        "I acknowledge this severe allergy risk and am overriding with clinical justification",
      liveClashBlockedHint:
        "Remove the conflicting medicine or check the clinical override acknowledgement above to save.",
      emergencyBannerTitle: "EMERGENCY BREAK-GLASS SESSION",
      emergencyBannerSubtitle:
        "Zero-OTP emergency override active. Full chronological visit notes, edits, and deletions are locked.",
      emergencyReasonPrefix: "Reason",
      emergencyAuditLoggedTag: "Logged to Patient Audit Trail",
      emergencyRestrictedNote:
        "Restricted ER View — Showing ONLY Severe Allergies, Active Medications, and Critical Conditions / Recent Labs.",
      emergencyCriticalLabel: "Critical Conditions / Recent Labs",
      scanRxButton: "Auto-Fill from Photo",
      scanningRx: "Scanning photo...",
      historyTitle: "Full Chronological History",
      historySubtitle:
        "Complete read-only record showing doctor-verified visits alongside patient-uploaded slips.",
      readOnlyBadge: "Read-Only Clinician View",
      refreshHistory: "Refresh History",
      loadingHistory: "Loading full history...",
      emptyHistory: "No medical history recorded for this patient yet.",
    },
  },
  bn: {
    patient: {
      timelineTitle: "আমার স্বাস্থ্য রেকর্ড",
      timelineSubtitle:
        "আপনার অ্যালার্জি, চলমান ওষুধ এবং ডাক্তার বা আপলোড করা ভিজিটের সহজ বিবরণ।",
      refreshTimeline: "তালিকা রিফ্রেশ করুন",
      loadingTimeline: "আপনার স্বাস্থ্য রেকর্ড লোড হচ্ছে...",
      knownAllergiesTitle: "জানা অ্যালার্জি",
      noAllergies: "এখনও কোনো ওষুধের অ্যালার্জি নথিভুক্ত নেই।",
      activeMedsTitle: "চলমান ওষুধ",
      noActiveMeds: "এখনও কোনো চলমান ওষুধ লেখা নেই।",
      visitHistoryTitle: "ভিজিটের ধারাবাহিক ইতিহাস",
      noVisitsYet:
        "এখনও কোনো ভিজিট সংরক্ষিত নেই। পুরোনো প্রেসক্রিপশন আপলোড করুন অথবা ডাক্তারকে লিপিবদ্ধ করতে বলুন।",
      summaryHeading: "আপনার স্বাস্থ্যকথা",
      storyVisitDatePrefix: "সর্বশেষ ভিজিট",
      storyDiagnosisLabel: "রোগ নির্ণয় / সমস্যা",
      storyMedicinesLabel: "ওষুধ ও ডোজ",
      storyLabsLabel: "ল্যাব টেস্ট ও ফলাফল",
      storyAllergiesLabel: "চিহ্নিত অ্যালার্জি",
      storyAdviceLabel: "পরামর্শ ও ফলো-আপ",
      storyNotRecorded: "এখনও নথিভুক্ত নেই",
      storyEmptyState:
        "পুরোনো প্রেসক্রিপশন আপলোড করলে বা ডাক্তার ভিজিট লিপিবদ্ধ করলে এখানে আপনার সম্পূর্ণ স্বাস্থ্য বিবরণ দেখাবে।",
      editInForm: "ফর্মে সম্পাদনা করুন",
      immutableAudit: "অপরিবর্তনীয় অডিট",
      hideFromDoctors: "ডাক্তারের থেকে লুকান",
      hiddenFromDoctors: "ডাক্তারের থেকে লুকানো",
      hiddenVisitNote: "ডাক্তার পোর্টাল থেকে লুকানো",
      maskDoctorTitle: "ডাক্তারের নাম গোপনীয়তা",
      maskDoctorLabel: "নতুন ডাক্তারদের কাছ থেকে পূর্বের ডাক্তারের নাম গোপন রাখুন",
      maskDoctorHelper:
        "চালু থাকলে নতুন ডাক্তাররা ব্যক্তিগত নামের বদলে যাচাইকৃত চিকিৎসক (পূর্ববর্তী হাসপাতাল) দেখতে পাবেন। আপনি নিজে সম্পূর্ণ নাম দেখতে পাবেন।",
      updateMedTitle: "কোনো ওষুধ বন্ধ হয়েছে?",
      updateMedSubtitle:
        "ওষুধ বন্ধ বা ডোজ পরিবর্তন হলে ওপর থেকে নির্বাচন করুন বা সংক্ষেপে লিখুন।",
      uploadTitle: "প্রেসক্রিপশন আপলোড",
      uploadSubtitle:
        "পুরোনো প্রেসক্রিপশন বা ল্যাব রিপোর্টের ছবি তুলুন, তথ্য যাচাই করুন এবং আপনার রেকর্ডে সেভ করুন।",
      uploadScanBoxTitle: "প্রেসক্রিপশন বা রিপোর্টের ছবি স্ক্যান করুন",
      uploadScanBoxHint:
        "ছবি থেকে স্বয়ংক্রিয়ভাবে ওষুধ, অ্যালার্জি ও টেস্টের তথ্য নিয়ে নিচের ঘরে বসানো হবে।",
      uploadScanButton: "ছবি বেছে নিন",
      uploadingScan: "ছবি পড়া হচ্ছে...",
      uploadDraftNotice:
        "ছবি থেকে নিচের ঘরগুলো পূরণ করা হয়েছে। সেভ করার আগে অনুগ্রহ করে যাচাই করুন।",
      dateLabel: "কাগজ / ভিজিটের তারিখ",
      notesLabel: "সমস্যা বা নোট (ঐচ্ছিক)",
      notesPlaceholder: "যেমন: জ্বর বা নিয়মিত সুগার পরীক্ষা",
      medsLabel: "ওষুধ ও ডোজ",
      medsPlaceholder: "যেমন: Metformin 500mg দিনে দুবার",
      allergiesLabel: "জানা অ্যালার্জি",
      allergiesPlaceholder: "যেমন: Penicillin",
      labsLabel: "সম্পন্ন ল্যাব টেস্ট",
      labsPlaceholder: "যেমন: CBC Blood Test — স্বাভাবিক",
      adviceLabel: "ডাক্তারের পরামর্শ / ফলো-আপ (ঐচ্ছিক)",
      advicePlaceholder: "যেমন: তেল ও ঝাল খাবার এড়িয়ে চলুন। ফলো-আপ: ১৭-০১-২০২০",
      saveSlipButton: "আমার রেকর্ডে সেভ করুন",
      savingSlip: "আপনার রেকর্ডে সেভ হচ্ছে...",
      saveSlipSuccess: "কাগজের স্লিপ আপনার স্বাস্থ্য রেকর্ডে সেভ হয়েছে।",
      idCardSectionTitle: "আপনার বহনযোগ্য HealP ID কার্ড",
      idCardSectionSubtitle:
        "যেকোনো ক্লিনিক বা হাসপাতালে এই কার্ডটি দেখান—আপনার OTP অনুমোদনেই ডাক্তার রেকর্ড দেখতে পাবেন।",
      cardBadgeLabel: "বহনযোগ্য হেলথ ID",
      copyId: "ID কপি করুন",
      copied: "কপি হয়েছে",
      cardFooterLine: "যেকোনো হাসপাতালে এটি দেখান",
      saveIdCard: "ID কার্ড সেভ করুন",
      privacyConsentTitle: "সম্মতি ও গোপনীয়তা নিয়ন্ত্রণ",
      privacyConsentToggle:
        "আমি সম্মতি দিচ্ছি যে আমার স্বাস্থ্য রেকর্ড সংরক্ষিত থাকবে এবং শুধুমাত্র আমার অনুমোদনেই শেয়ার হবে।",
      eraseTitle: "আমার সম্পূর্ণ মেডিকেল মেমোরি মুছুন",
      eraseSubtitle:
        "আপনার সম্পূর্ণ ইতিহাস, আপলোড করা স্লিপ, অ্যালার্জি ও প্রোফাইল HealP থেকে স্থায়ীভাবে মুছে ফেলবে।",
      eraseButton: "আমার সম্পূর্ণ রেকর্ড মুছুন",
      listenCarePlan: "শুনুন",
      stopListening: "থামান",
      speechUnsupported: "এই ব্রাউজারে ভয়েস শোনা সমর্থিত নয়।",
    },
    doctor: {
      briefingTitle: "৩০-সেকেন্ড ক্লিনিক্যাল ব্রিফিং",
      briefingSubtitle:
        "ওষুধ লেখা বা নতুন টেস্ট দেওয়ার আগে রোগীর তাৎক্ষণিক সারাংশ।",
      generatingBriefing: "৩০-সেকেন্ডের ব্রিফিং তৈরি হচ্ছে...",
      refreshBriefing: "ব্রিফিং আপডেট করুন",
      askMemoryTitle: "রোগীর রেকর্ড জিজ্ঞাসা করুন",
      askMemoryPlaceholder:
        "অ্যালার্জি, পূর্বের CBC রিপোর্ট বা ডায়াবেটিসের ওষুধ সম্পর্কে লিখুন...",
      askMemoryButton: "জিজ্ঞাসা করুন",
      askMemorySearching: "রেকর্ড খোঁজা হচ্ছে...",
      askMemoryAnswerLabel: "মেমোরি থেকে উত্তর",
      askMemoryPrompts: [
        "কোনো ওষুধের অ্যালার্জি আছে?",
        "শেষ CBC রিপোর্টের মান কী?",
        "আগের ডায়াবেটিসের ওষুধ কী ছিল?",
      ],
      doneToday: "আজ সম্পন্ন",
      doneOneDayAgo: "১ দিন আগে সম্পন্ন",
      doneDaysAgoPrefix: "",
      doneDaysAgoSuffix: "দিন আগে সম্পন্ন",
      atClinicPrefix: "",
      skipRepeatTest: "পুনরাবৃত্তি এড়িয়ে চলুন",
      clinicFieldLabel: "বর্তমান ক্লিনিক / হাসপাতাল",
      reasonFieldLabel: "আজকের ভিজিটের কারণ",
      reasonPlaceholder: "যেমন: তীব্র জ্বর ও গলা ব্যথা",
      severeAllergiesTitle: "গুরুতর অ্যালার্জি",
      noSevereAllergies: "কোনো গুরুতর অ্যালার্জি নথিভুক্ত নেই।",
      activeMedsTitle: "চলমান ওষুধসমূহ",
      recentLabsTitle: "সাম্প্রতিক ল্যাব রিপোর্ট (পুনরাবৃত্তি রোধ)",
      pastContextTitle: "পূর্ববর্তী গুরুত্বপূর্ণ ভিজিট ও প্রসঙ্গ",
      logVisitTitle: "ভিজিট লিপিবদ্ধ করুন",
      logVisitSubtitle:
        "ডাক্তার-যাচাইকৃত রেকর্ড সেভ করার আগে প্রস্তাবিত ওষুধ বা টেস্টের সংঘাত যাচাই করুন।",
      clashCheckTitle: "লাইভ অ্যালার্জি সংঘাত ও ডুপ্লিকেট টেস্ট যাচাই",
      clashCheckSubtitle:
        "সেভ করার আগে নতুন ওষুধ (যেমন Amoxicillin বনাম Penicillin) বা ল্যাব টেস্ট (CBC) পরীক্ষা করুন।",
      clashInputPlaceholder: "যেমন: Amoxicillin 500mg অথবা CBC Blood Test",
      clashButton: "সংঘাত যাচাই করুন",
      checkingClash: "ইতিহাস যাচাই হচ্ছে...",
      redClashTitle: "অ্যালার্জি সংঘাত সতর্কতা",
      amberDuplicateTitle: "সাম্প্রতিক পুনরাবৃত্ত টেস্ট সতর্কতা",
      clearClashTitle: "কোনো সংঘাত বা ডুপ্লিকেট পাওয়া যায়নি",
      clinicInputLabel: "ক্লিনিক / হাসপাতাল",
      clinicPlaceholder: "যেমন: City General OPD",
      visitDateLabel: "ভিজিটের তারিখ",
      diagnosisLabel: "রোগ নির্ণয় / ক্লিনিক্যাল মূল্যায়ন",
      diagnosisPlaceholder: "যেমন: Acute Pharyngitis",
      medsLabel: "নির্ধারিত ওষুধ ও ডোজ",
      medsPlaceholder: "যেমন: Azithromycin 500mg OD ৫ দিন",
      newAllergiesLabel: "নতুন শনাক্ত অ্যালার্জি",
      newAllergiesPlaceholder: "যেমন: Penicillin",
      labsOrderedLabel: "প্রস্তাবিত / পরীক্ষিত ল্যাব টেস্ট",
      labsOrderedPlaceholder: "যেমন: CBC, CRP",
      adviceLabel: "ডাক্তারের পরামর্শ / ফলো-আপ (ঐচ্ছিক)",
      advicePlaceholder: "যেমন: তেল ও ঝাল খাবার এড়িয়ে চলুন। ফলো-আপ: ১৭-০১-২০২০",
      saveClinicalVisit: "ডাক্তার-যাচাইকৃত ভিজিট সেভ করুন",
      savingClinicalVisit: "ভিজিট সেভ হচ্ছে...",
      saveVisitSuccess: "ডাক্তার-যাচাইকৃত ক্লিনিক্যাল ভিজিট সেভ হয়েছে।",
      liveClashTitle: "⚠️ গুরুতর অ্যালার্জি সংঘাত শনাক্ত হয়েছে",
      liveClashConflictWord: "এর সাথে সংঘাত তৈরি করছে",
      liveClashOverrideLabel:
        "আমি এই গুরুতর অ্যালার্জি ঝুঁকি সম্পর্কে অবগত এবং ক্লিনিক্যাল কারণে তা অনুমোদন করছি",
      liveClashBlockedHint:
        "সেভ করতে সংঘাতপূর্ণ ওষুধটি সরান অথবা ওপরের ঝুঁকি স্বীকারের চেকবক্সে টিক দিন।",
      emergencyBannerTitle: "জরুরি ব্রেক-গ্লাস ER সেশন",
      emergencyBannerSubtitle:
        "OTP-বিহীন জরুরি অ্যাক্সেস চালু রয়েছে। পূর্ণ ভিজিট ইতিহাস, সম্পাদনা ও মুছে ফেলা বন্ধ আছে।",
      emergencyReasonPrefix: "কারণ",
      emergencyAuditLoggedTag: "রোগীর অডিট রেকর্ডে নথিভুক্ত",
      emergencyRestrictedNote:
        "সীমিত ER ভিউ — শুধুমাত্র গুরুতর অ্যালার্জি, চলমান ওষুধ এবং জরুরি অবস্থা / সাম্প্রতিক ল্যাব দেখানো হচ্ছে।",
      emergencyCriticalLabel: "জরুরি অবস্থা / সাম্প্রতিক ল্যাব",
      scanRxButton: "ছবি থেকে পূরণ করুন",
      scanningRx: "ছবি স্ক্যান হচ্ছে...",
      historyTitle: "সম্পূর্ণ ধারাবাহিক ইতিহাস",
      historySubtitle:
        "ডাক্তার-যাচাইকৃত ভিজিট ও রোগীর আপলোড করা স্লিপসহ সম্পূর্ণ পঠনযোগ্য ইতিহাস।",
      readOnlyBadge: "শুধুমাত্র দেখার জন্য (Read-Only)",
      refreshHistory: "ইতিহাস রিফ্রেশ করুন",
      loadingHistory: "সম্পূর্ণ ইতিহাস লোড হচ্ছে...",
      emptyHistory: "এই রোগীর জন্য এখনও কোনো চিকিৎসা ইতিহাস নেই।",
    },
  },
};
