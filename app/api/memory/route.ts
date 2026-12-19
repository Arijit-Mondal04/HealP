import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import {
  correctMemory,
  forget,
  getAllMemories,
  listMemoryRecords,
  remember,
} from "@/lib/memory";

export async function GET(request: NextRequest) {
  try {
    const patientId = request.nextUrl.searchParams.get("patientId")?.trim() ?? "";
    if (!patientId) {
      return NextResponse.json(
        { error: "patientId query parameter is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    const [completeHistory, records] = await Promise.all([
      getAllMemories(patientId),
      listMemoryRecords(patientId),
    ]);

    return NextResponse.json({
      patientId,
      completeHistory,
      records,
    });
  } catch (error) {
    return errorResponse(error, "Failed to retrieve patient memory.");
  }
}

interface PatchMemoryBody {
  patientId?: string;
  consent?: boolean;
  memoryId?: string;
  updatedText?: string;
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as PatchMemoryBody;
    const patientId = body.patientId?.trim() ?? "";
    const memoryId = body.memoryId?.trim() ?? "";
    const updatedText = body.updatedText?.trim() ?? "";

    if (!patientId || !updatedText) {
      return NextResponse.json(
        {
          error: "patientId and updatedText are required.",
          code: "validation_error",
        },
        { status: 400 }
      );
    }

    if (body.consent !== true) {
      return NextResponse.json(
        {
          error: "Patient consent is required before modifying records.",
          code: "consent_required",
        },
        { status: 400 }
      );
    }

    if (memoryId) {
      const corrected = await correctMemory(patientId, memoryId, updatedText);
      return NextResponse.json({
        patientId,
        mode: "corrected",
        corrected,
      });
    }

    const source = await remember(
      patientId,
      `Medication Update / Stoppage Note: ${updatedText}`
    );
    return NextResponse.json({
      patientId,
      mode: "logged",
      source,
    });
  } catch (error) {
    return errorResponse(error, "Failed to update patient memory.");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const patientId = request.nextUrl.searchParams.get("patientId")?.trim() ?? "";
    if (!patientId) {
      return NextResponse.json(
        { error: "patientId query parameter is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    await forget(patientId);

    return NextResponse.json({
      patientId,
      forgotten: true,
    });
  } catch (error) {
    return errorResponse(error, "Failed to erase patient memory.");
  }
}
