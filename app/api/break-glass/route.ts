import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { remember } from "@/lib/memory";

interface BreakGlassRequestBody {
  patientId?: string;
  doctorName?: string;
  clinicName?: string;
  regId?: string;
  reason?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BreakGlassRequestBody;
    const patientId = body.patientId?.trim() ?? "";
    const doctorName = body.doctorName?.trim() ?? "";
    const clinicName = body.clinicName?.trim() || "Emergency Department";
    const regId = body.regId?.trim() || "Verified";
    const reason = body.reason?.trim() ?? "";

    if (!patientId || !doctorName || !reason) {
      return NextResponse.json(
        {
          error: "patientId, doctorName, and emergency reason are required.",
          code: "validation_error",
        },
        { status: 400 }
      );
    }

    const timestamp = new Date().toISOString();
    const readableDoctor = /^dr\.?\s/i.test(doctorName)
      ? doctorName
      : `Dr. ${doctorName}`;

    const auditNote = `EMERGENCY BREAK-GLASS ACCESS by ${readableDoctor} (${clinicName}, Reg: ${regId}) at ${timestamp} — Reason: ${reason}`;
    const source = await remember(patientId, auditNote);

    return NextResponse.json({
      audited: true,
      patientId,
      timestamp,
      auditNote,
      source,
    });
  } catch (error) {
    return errorResponse(error, "Failed to log Break-Glass emergency access.");
  }
}
