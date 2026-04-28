import { NextRequest, NextResponse } from "next/server";
import { extractSurveyData } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { error: "imageBase64 is required" },
        { status: 400 }
      );
    }

    const result = await extractSurveyData(imageBase64, mimeType || "image/jpeg");
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Survey extraction error:", error);
    return NextResponse.json(
      { error: "Failed to extract survey data" },
      { status: 500 }
    );
  }
}
