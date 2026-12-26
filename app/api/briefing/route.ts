import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { generateDoctorBriefing } from "@/lib/gemini";
import type { Language } from "@/lib/i18n";
import { listMemoryRecords, recall } from "@/lib/memory";
import {
  isBreakGlassAuditRecord,
  maskDoctorTagInMemoryText,
} from "@/lib/patient-privacy";

interface BriefingRequestBody {
  patientId?: string;
  currentHospital?: string;
  reasonForVisit?: string;
  language?: Language;
  hiddenRecordIds?: number[];
  maskDoctorNames?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BriefingRequestBody;
    const patientId = body.patientId?.trim() ?? "";
    const currentHospital = body.currentHospital?.trim() || "SSKM Hospital";
    const reasonForVisit =
      body.reasonForVisit?.trim() || "General continuity of care evaluation";
    const language: Language = body.language === "bn" ? "bn" : "en";
    const hiddenSet = new Set(
      Array.isArray(body.hiddenRecordIds)
        ? body.hiddenRecordIds.filter(
            (id): id is number => typeof id === "number" && Number.isInteger(id)
          )
        : []
    );
    const maskDoctorNames = body.maskDoctorNames !== false;

    if (!patientId) {
      return NextResponse.json(
        { error: "patientId is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    let memoryText: string;

    if (hiddenSet.size > 0) {
      const records = await listMemoryRecords(patientId, 50);
      const visibleRecords = records.filter(
        (rec) => isBreakGlassAuditRecord(rec.text) || !hiddenSet.has(rec.id)
      );

      memoryText =
        visibleRecords.length > 0
          ? visibleRecords
              .map((rec) => {
                const base = maskDoctorNames
                  ? maskDoctorTagInMemoryText(rec.text)
                  : rec.text;
                const stamp = rec.said_at || rec.learned_at || "";
                return stamp ? `[${stamp}] ${base}` : base;
              })
              .join("\n")
          : "Nothing is known about this patient yet.";
    } else {
      // MUST call recall(patientId, reasonForVisit) first
      const rawRecalled = await recall(patientId, reasonForVisit);
      memoryText = maskDoctorNames
        ? maskDoctorTagInMemoryText(rawRecalled)
        : rawRecalled;
    }

    const card = await generateDoctorBriefing({
      patientId,
      currentHospital,
      reasonForVisit,
      memoryText,
      language,
    });

    return NextResponse.json({
      patientId,
      currentHospital,
      reasonForVisit,
      language,
      recalledMemory: memoryText,
      card,
    });
  } catch (error) {
    return errorResponse(error, "Failed to generate 30-second doctor briefing.");
  }
}
