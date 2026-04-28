import { NextRequest, NextResponse } from "next/server";
import { matchVolunteers } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { need, volunteers } = body;

    if (!need || !volunteers) {
      return NextResponse.json(
        { error: "need and volunteers are required" },
        { status: 400 }
      );
    }

    const matches = await matchVolunteers(need, volunteers);
    return NextResponse.json({ success: true, data: matches });
  } catch (error) {
    console.error("Volunteer matching error:", error);
    return NextResponse.json(
      { error: "Failed to match volunteers" },
      { status: 500 }
    );
  }
}
