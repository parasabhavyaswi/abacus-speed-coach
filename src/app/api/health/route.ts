import { NextResponse } from "next/server";
import { getStorageMode } from "@/lib/db";

export async function GET() {
  const storageMode = getStorageMode();
  const geminiConfigured = Boolean(
    process.env.GEMINI_API_KEY?.trim() &&
      process.env.GEMINI_API_KEY.trim() !== "your-gemini-api-key"
  );

  return NextResponse.json({
    ok: true,
    storageMode,
    geminiConfigured,
  });
}
