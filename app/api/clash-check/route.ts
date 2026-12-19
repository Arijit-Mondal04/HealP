import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { checkClinicalClash } from "@/lib/gemini";
import type { Language } from "@/lib/i18n";
import { getAllMemories, recall } from "@/lib/memory";

interface ClashCheckRequestBody {
  patientId?: string;
  currentHospital?: string;
  itemToCheck?: string;
  language?: Language;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ClashCheckRequestBody;
    const patientId = body.patientId?.trim() ?? "";
    const currentHospital = body.currentHospital?.trim() || "SSKM Hospital";
    const itemToCheck = body.itemToCheck?.trim() ?? "";
    const language: Language = body.language === "bn" ? "bn" : "en";

    if (!patientId || !itemToCheck) {
      return NextResponse.json(
        {
          error: "patientId and itemToCheck are required.",
          code: "validation_error",
        },
        { status: 400 }
      );
    }

    const [recalledCue, completeHistory] = await Promise.all([
      recall(patientId, itemToCheck),
      getAllMemories(patientId),
    ]);

    const combinedMemory = [
      "Cue Briefing:",
      recalledCue,
      "",
      "Complete Medical History:",
      completeHistory,
    ].join("\n");

    const result = await checkClinicalClash({
      patientId,
      currentHospital,
      itemToCheck,
      memoryText: combinedMemory,
      language,
    });

    return NextResponse.json({
      patientId,
      currentHospital,
      itemToCheck,
      language,
      result,
    });
  } catch (error) {
    return errorResponse(error, "Failed to check prescription or lab test clash.");
  }
}
