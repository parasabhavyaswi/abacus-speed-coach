import { NextRequest, NextResponse } from "next/server";
import { verifyProfileToken } from "@/lib/crypto";
import {
  getTestSessionById,
  listTestSessions,
  updateSessionCoachResult,
} from "@/lib/db";
import { analyzeSessionWithGemini } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const payload = verifyProfileToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Profile PIN unlock required for AI coaching." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as { sessionId?: string };
    const sessionId = (body.sessionId ?? "").trim();
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
    }

    const session = await getTestSessionById(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }
    if (session.profileId !== payload.profileId) {
      return NextResponse.json(
        { error: "You can only analyze sessions for your unlocked profile." },
        { status: 403 }
      );
    }

    // Avoid re-calling Gemini if already analyzed for this session
    if (session.aiAnalysis) {
      return NextResponse.json({
        analysis: session.aiAnalysis,
        session,
      });
    }

    const allProfileSessions = await listTestSessions({
      profileId: payload.profileId,
      limit: 8,
    });
    const recentPrior = allProfileSessions.filter((s) => s.id !== session.id);

    const analysis = await analyzeSessionWithGemini(session, recentPrior);
    const updatedSession = await updateSessionCoachResult(session.id, analysis);

    return NextResponse.json({
      analysis,
      session: updatedSession,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI coach analysis failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
