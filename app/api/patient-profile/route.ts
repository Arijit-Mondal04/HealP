import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { getAllMemories, listMemoryRecords, recall, remember } from "@/lib/memory";
import {
  extractPatientProfileFromMemory,
  type PatientSex,
} from "@/lib/patients-store";

export async function GET(request: NextRequest) {
  try {
    const patientId = request.nextUrl.searchParams.get("patientId")?.trim() ?? "";
    if (!patientId) {
      return NextResponse.json(
        { error: "patientId query parameter is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    const [recalledIdentity, completeHistory, records] = await Promise.all([
      recall(
        patientId,
        "Patient full name, age, gender, sex, date of birth, blood group, and registration profile"
      ),
      getAllMemories(patientId),
      listMemoryRecords(patientId, 50),
    ]);

    const profile = extractPatientProfileFromMemory(patientId, [
      ...records.map((r) => r.text),
      completeHistory,
      recalledIdentity,
    ]);

    return NextResponse.json({
      patientId,
      found: Boolean(profile?.name),
      profile,
    });
  } catch (error) {
    return errorResponse(error, "Failed to retrieve patient profile.");
  }
}

interface SavePatientProfileBody {
  patientId?: string;
  consent?: boolean;
  name?: string;
  ageGender?: string;
  dob?: string;
  sex?: PatientSex;
  preferredLanguage?: string;
  bloodGroup?: string;
  allergies?: string[];
  locality?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SavePatientProfileBody;
    const patientId = body.patientId?.trim() ?? "";
    const name = body.name?.trim() ?? "";

    if (!patientId || !name) {
      return NextResponse.json(
        { error: "patientId and name are required.", code: "validation_error" },
        { status: 400 }
      );
    }

    if (body.consent !== true) {
      return NextResponse.json(
        {
          error: "Patient consent is required before saving profile metadata.",
          code: "consent_required",
        },
        { status: 400 }
      );
    }

    const parts = [
      `[Patient Profile] Name: ${name}`,
      body.ageGender?.trim() ? `Age/Gender: ${body.ageGender.trim()}` : null,
      body.dob?.trim() ? `DOB: ${body.dob.trim()}` : null,
      body.sex?.trim() ? `Sex: ${body.sex.trim()}` : null,
      body.bloodGroup?.trim() ? `Blood Group: ${body.bloodGroup.trim()}` : null,
      body.locality?.trim() ? `Locality: ${body.locality.trim()}` : null,
      body.allergies && body.allergies.length > 0
        ? `Known Allergies: ${body.allergies.join(", ")}`
        : null,
    ].filter(Boolean);

    const profileNote = parts.join(" | ");
    const source = await remember(patientId, profileNote);

    return NextResponse.json({
      saved: true,
      patientId,
      source,
    });
  } catch (error) {
    return errorResponse(error, "Failed to save patient profile.");
  }
}
