import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { parseMemorySourceTag } from "@/lib/doctor-session";
import { answerPatientMemoryQuery } from "@/lib/gemini";
import type { Language } from "@/lib/i18n";
import { listMemoryRecords, recall } from "@/lib/memory";

interface AskMemoryRequestBody {
  patientId?: string;
  query?: string;
  language?: Language;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AskMemoryRequestBody;
    const patientId = body.patientId?.trim() ?? "";
    const query = body.query?.trim() ?? "";
    const language: Language = body.language === "bn" ? "bn" : "en";

    if (!patientId || !query) {
      return NextResponse.json(
        {
          error: "patientId and query are required.",
          code: "validation_error",
        },
        { status: 400 }
      );
    }

    const [recalledCue, records] = await Promise.all([
      recall(patientId, query),
      listMemoryRecords(patientId, 50),
    ]);

    const recordsBlock = records
      .map((rec) => {
        const stamp = rec.said_at || rec.learned_at || "";
        return stamp ? `[${stamp}] ${rec.text}` : rec.text;
      })
      .join("\n");

    const combinedMemory = [
      "Cue Briefing:",
      recalledCue,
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

    // Cross-check source provenance against actual stored records using parseMemorySourceTag
    let resolvedSourceKind = result.sourceKind;
    let resolvedDoctorName = result.doctorName;

    const cleanAnswer = parseMemorySourceTag(result.answer).displayText;
    const excerptNeedle = result.matchedExcerpt.trim().toLowerCase();

    if (excerptNeedle.length >= 6) {
      const matchedRecord = records.find((rec) =>
        rec.text.toLowerCase().includes(excerptNeedle)
      );
      if (matchedRecord) {
        const parsedTag = parseMemorySourceTag(matchedRecord.text);
        if (parsedTag.sourceKind) {
          resolvedSourceKind = parsedTag.sourceKind;
          if (parsedTag.doctorName) {
            resolvedDoctorName = parsedTag.doctorName;
          }
        }
      }
    }

    if (!resolvedSourceKind && records.length > 0) {
      const queryTokens = query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 3);
      const tokenMatchRecord = records.find((rec) => {
        const lower = rec.text.toLowerCase();
        return queryTokens.some((tok) => lower.includes(tok));
      });
      if (tokenMatchRecord) {
        const parsedTag = parseMemorySourceTag(tokenMatchRecord.text);
        if (parsedTag.sourceKind) {
          resolvedSourceKind = parsedTag.sourceKind;
          if (parsedTag.doctorName) {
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
      doctorName: resolvedDoctorName || undefined,
    });
  } catch (error) {
    return errorResponse(error, "Failed to query patient memory.");
  }
}
