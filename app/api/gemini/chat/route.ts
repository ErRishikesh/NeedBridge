import { NextRequest, NextResponse } from "next/server";
import { chatWithAssistant } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, context } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "message is required" },
        { status: 400 }
      );
    }

    const response = await chatWithAssistant(message.trim(), context || {});
    return NextResponse.json({ success: true, data: response });
  } catch (error: unknown) {
    const msg = (error as Error).message || "";
    console.error("Chat API error:", msg);

    // Specific quota / config messages
    if (msg.includes("GEMINI_API_KEY is not configured")) {
      return NextResponse.json(
        { error: "AI not configured. Add GEMINI_API_KEY to .env.local" },
        { status: 503 }
      );
    }
    if (msg === "QUOTA_EXCEEDED" || msg.includes("429") || msg.includes("quota")) {
      return NextResponse.json(
        { error: "AI quota exceeded for today. Try again tomorrow or update the API key." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "AI service temporarily unavailable. Please try again." },
      { status: 500 }
    );
  }
}
