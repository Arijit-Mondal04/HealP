import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { parsePrescriptionImage } from "@/lib/gemini";
import type { Language } from "@/lib/i18n";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawLang = formData.get("language");
    const language: Language = rawLang === "bn" ? "bn" : "en";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required.", code: "validation_error" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files (PNG, JPG, WebP) are supported.", code: "validation_error" },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        {
          error:
            "Image exceeds the 4 MB upload limit. Please choose a smaller photo.",
          code: "payload_too_large",
        },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const extracted = await parsePrescriptionImage({
      base64Data,
      mimeType: file.type,
      language,
    });

    return NextResponse.json({ extracted });
  } catch (error) {
    return errorResponse(error, "Failed to parse prescription or lab report photo.");
  }
}
