
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { gemini, AI_MODEL } from "@/lib/ai/gemini";

export async function GET() {
  await connection();

  try {
    const response = await gemini.models.generateContent({
      model: AI_MODEL,
      contents: "Say hello in one short sentence.",
    });

    return NextResponse.json({
      success: true,
      model: AI_MODEL,
      message: response.text,
    });
  } catch (error) {
    console.error("Gemini API test error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown Gemini API error",
      },
      { status: 500 }
    );
  }
}
