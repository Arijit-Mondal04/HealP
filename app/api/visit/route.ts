import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { remember } from "@/lib/memory";

interface VisitRequestBody {
  patientId?: string;
  visitId?: string;
  consent?: boolean;
  hospitalName?: string;
  visitDate?: string;
  diagnosis?: string;
  medicines?: string;
  allergies?: string;
  labTests?: string;
  advice?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as VisitRequestBody;
    const patientId = body.patientId?.trim() ?? "";

    if (!patientId) {
      return NextResponse.json(
        { error: "patientId is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    if (body.consent !== true) {
      return NextResponse.json(
        {
          error: "Patient consent is required before saving records.",
          code: "consent_required",
        },
        { status: 400 }
      );
    }

    const hospitalName = body.hospitalName?.trim() || "Unspecified Kolkata Hospital";
    const visitDate = body.visitDate?.trim() || new Date().toISOString().slice(0, 10);
    const visitId =
      body.visitId?.trim() ||
      `VIS-${randomUUID().slice(0, 8).toUpperCase()}`;
    const loggedAt = new Date().toISOString();
    const diagnosis = body.diagnosis?.trim() ?? "";
    const medicines = body.medicines?.trim() ?? "";
    const allergies = body.allergies?.trim() ?? "";
    const labTests = body.labTests?.trim() ?? "";
    const advice = body.advice?.trim() ?? "";

    if (!diagnosis && !medicines && !allergies && !labTests && !advice) {
      return NextResponse.json(
        {
          error:
            "Provide at least one factual clinical field (Diagnosis, Medicines, Allergies, Lab Tests, or Advice).",
          code: "validation_error",
        },
        { status: 400 }
      );
    }

    const lines = [
      `Hospital Visit Record (${visitDate} at ${hospitalName}) — Ref ${visitId} (${loggedAt}):`,
      diagnosis ? `- Diagnosis: ${diagnosis}` : null,
      medicines ? `- Medicines & Doses: ${medicines}` : null,
      allergies ? `- Allergies: ${allergies}` : null,
      labTests ? `- Lab Tests Done (${hospitalName}, ${visitDate}): ${labTests}` : null,
      advice ? `- Advice Given & Follow-Up: ${advice}` : null,
    ].filter(Boolean);

    const factualNote = lines.join("\n");
    const source = await remember(patientId, factualNote);

    return NextResponse.json({
      patientId,
      visitId,
      loggedAt,
      savedNote: factualNote,
      source,
    });
  } catch (error) {
    return errorResponse(error, "Failed to save hospital visit.");
  }
}
