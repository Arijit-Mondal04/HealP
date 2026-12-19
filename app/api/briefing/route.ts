import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { generateDoctorBriefing } from "@/lib/gemini";
import type { Language } from "@/lib/i18n";
import { recall } from "@/lib/memory";

interface BriefingRequestBody {
  patientId?: string;
  currentHospital?: string;
  reasonForVisit?: string;
  language?: Language;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BriefingRequestBody;
    const patientId = body.patientId?.trim() ?? "";
    const currentHospital = body.currentHospital?.trim() || "SSKM Hospital";
    const reasonForVisit =
      body.reasonForVisit?.trim() || "General continuity of care evaluation";
    const language: Language = body.language === "bn" ? "bn" : "en";

    if (!patientId) {
      return NextResponse.json(
        { error: "patientId is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    // MUST call recall(patientId, reasonForVisit) first
    const recalledMemory = await recall(patientId, reasonForVisit);

    const card = await generateDoctorBriefing({
      patientId,
      currentHospital,
      reasonForVisit,
      memoryText: recalledMemory,
      language,
    });

    return NextResponse.json({
      patientId,
      currentHospital,
      reasonForVisit,
      language,
      recalledMemory,
      card,
    });
  } catch (error) {
    return errorResponse(error, "Failed to generate 30-second doctor briefing.");
  }
}
