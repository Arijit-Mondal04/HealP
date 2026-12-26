import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { parseMemorySourceTag } from "@/lib/doctor-session";
import { answerPatientMemoryQuery } from "@/lib/gemini";
import type { Language } from "@/lib/i18n";
import { listMemoryRecords, recall } from "@/lib/memory";
import {
  isBreakGlassAuditRecord,
  maskDoctorNames,
} from "@/lib/patient-privacy";

interface AskMemoryRequestBody {
  patientId?: string;
  query?: string;
  language?: Language;
  hiddenRecordIds?: number[];
  maskDoctorNames?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AskMemoryRequestBody;
    const patientId = body.patientId?.trim() ?? "";
    const query = body.query?.trim() ?? "";
    const language: Language = body.language === "bn" ? "bn" : "en";
    const hiddenSet = new Set(
      Array.isArray(body.hiddenRecordIds)
        ? body.hiddenRecordIds.filter(
            (id): id is number => typeof id === "number" && Number.isInteger(id)
          )
        : []
    );
    const maskDoctorNamesFlag = body.maskDoctorNames !== false;

    if (!patientId || !query) {
      return NextResponse.json(
        {
          error: "patientId and query are required.",
          code: "validation_error",
        },
        { status: 400 }
      );
    }

    const [recalledCue, allRecords] = await Promise.all([
      recall(patientId, query),
      listMemoryRecords(patientId, 50),
    ]);

    const visibleRecords =
      hiddenSet.size > 0
        ? allRecords.filter(
            (rec) => isBreakGlassAuditRecord(rec.text) || !hiddenSet.has(rec.id)
          )
        : allRecords;

    const recordsBlock = visibleRecords
      .map((rec) => {
        const text = maskDoctorNamesFlag
          ? maskDoctorNames(rec.text)
          : rec.text;
        const stamp = rec.said_at || rec.learned_at || "";
        return stamp ? `[${stamp}] ${text}` : text;
      })
      .join("\n");

    const combinedMemory =
      hiddenSet.size > 0
        ? [
            "Stored Memory Entries (filtered by patient visibility):",
            recordsBlock || "None recorded.",
          ].join("\n")
        : [
            "Cue Briefing:",
            maskDoctorNamesFlag ? maskDoctorNames(recalledCue) : recalledCue,
            "",
            "Stored Memory Entries (with source tags):",
            recordsBlock || "None recorded.",
          ].join("\n");

    const result = await answerPatientMemoryQuery({
      patientId,
      query,
      memoryText: combinedMemory,
      language,
    });

    // Cross-check source provenance against visible stored records using parseMemorySourceTag
    let resolvedSourceKind = result.sourceKind;
    let resolvedDoctorName = maskDoctorNamesFlag ? "" : result.doctorName;

    const cleanAnswerBase = parseMemorySourceTag(result.answer).displayText;
    const cleanAnswer = maskDoctorNamesFlag
      ? maskDoctorNames(cleanAnswerBase)
      : cleanAnswerBase;
    const excerptNeedle = result.matchedExcerpt.trim().toLowerCase();

    if (excerptNeedle.length >= 6) {
      const matchedRecord = visibleRecords.find((rec) =>
        rec.text.toLowerCase().includes(excerptNeedle)
      );
      if (matchedRecord) {
        const parsedTag = parseMemorySourceTag(matchedRecord.text);
        if (parsedTag.sourceKind) {
          resolvedSourceKind = parsedTag.sourceKind;
          if (!maskDoctorNamesFlag && parsedTag.doctorName) {
            resolvedDoctorName = parsedTag.doctorName;
          }
        }
      }
    }

    if (!resolvedSourceKind && visibleRecords.length > 0) {
      const queryTokens = query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 3);
      const tokenMatchRecord = visibleRecords.find((rec) => {
        const lower = rec.text.toLowerCase();
        return queryTokens.some((tok) => lower.includes(tok));
      });
      if (tokenMatchRecord) {
        const parsedTag = parseMemorySourceTag(tokenMatchRecord.text);
        if (parsedTag.sourceKind) {
          resolvedSourceKind = parsedTag.sourceKind;
          if (!maskDoctorNamesFlag && parsedTag.doctorName) {
            resolvedDoctorName = parsedTag.doctorName;
          }
        }
      }
    }

    return NextResponse.json({
      patientId,
      query,
      language,
      answer: cleanAnswer,
      sourceKind: resolvedSourceKind,
      doctorName: maskDoctorNamesFlag ? undefined : resolvedDoctorName || undefined,
    });
  } catch (error) {
    return errorResponse(error, "Failed to query patient memory.");
  }
}
