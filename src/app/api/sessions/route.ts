import { NextRequest, NextResponse } from "next/server";
import { verifyProfileToken } from "@/lib/crypto";
import {
  createTestSession,
  getProfileRecordById,
  listTestSessions,
  updateProfileProgress,
} from "@/lib/db";
import { getConceptDrill } from "@/lib/levels";
import {
  ALLOWED_QUESTION_COUNTS,
  type QuestionAttempt,
  type QuestionCountOption,
  type TimerMode,
} from "@/types/abacus";

export async function GET(req: NextRequest) {
  try {
    const profileId = req.nextUrl.searchParams.get("profileId")?.trim() || undefined;
    const limitParam = Number(req.nextUrl.searchParams.get("limit") || "200");
    const limit = Math.max(1, Math.min(500, limitParam || 200));

    const sessions = await listTestSessions({ profileId, limit });
    return NextResponse.json({ sessions });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load sessions";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const payload = verifyProfileToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Unlock your profile with your 4-digit PIN before saving scores." },
        { status: 401 }
      );
    }

    const profile = await getProfileRecordById(payload.profileId);
    if (!profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    const body = (await req.json()) as {
      level: number;
      conceptKey?: string;
      questionCount: number;
      timerMode: TimerMode;
      countdownLimitSec: number | null;
      totalTimeSec: number;
      timedOut: boolean;
      questionResults: QuestionAttempt[];
    };

    const level = Math.max(1, Math.min(20, Math.round(Number(body.level) || 1)));
    const concept = getConceptDrill(level, body.conceptKey);
    const qCountNum = Number(body.questionCount);
    if (!ALLOWED_QUESTION_COUNTS.includes(qCountNum as QuestionCountOption)) {
      return NextResponse.json(
        { error: "Question count must be a multiple of 10 between 10 and 100." },
        { status: 400 }
      );
    }
    const questionCount = qCountNum as QuestionCountOption;

    const results = Array.isArray(body.questionResults)
      ? body.questionResults.slice(0, questionCount)
      : [];

    const correctCount = results.filter((r) => r.isCorrect).length;
    const unansweredCount =
      results.filter((r) => r.isUnanswered).length +
      Math.max(0, questionCount - results.length);
    const incorrectCount = Math.max(
      0,
      questionCount - correctCount - unansweredCount
    );

    const accuracyPct = Number(((correctCount / questionCount) * 100).toFixed(2));
    const totalTimeSec = Number(Math.max(0.1, Number(body.totalTimeSec) || 0.1).toFixed(2));
    const answeredCount = Math.max(1, questionCount - unansweredCount);
    const avgSecPerQuestion = Number((totalTimeSec / answeredCount).toFixed(2));

    const savedSession = await createTestSession({
      profileId: profile.id,
      profileName: profile.name,
      level,
      conceptKey: concept.key,
      conceptLabel: concept.fullLabel,
      questionCount,
      timerMode: body.timerMode === "stopwatch" ? "stopwatch" : "countdown",
      countdownLimitSec: body.countdownLimitSec ?? null,
      score: correctCount,
      correctCount,
      incorrectCount,
      unansweredCount,
      accuracyPct,
      totalTimeSec,
      avgSecPerQuestion,
      targetSecPerQuestion: concept.targetSecPerQuestion,
      timedOut: Boolean(body.timedOut),
      weakAreas: "",
      aiNotes: "",
      aiAnalysis: null,
      questionResults: results,
    });

    // Update profile best score for this level and advance currentLevel if mastered
    const updatedProfile = await updateProfileProgress(profile.id, (curr) => {
      const key = String(level);
      const prev = curr.bestScores[key];
      const nextBest = {
        bestAccuracy: prev
          ? Math.max(prev.bestAccuracy, accuracyPct)
          : accuracyPct,
        bestScore: prev ? Math.max(prev.bestScore, correctCount) : correctCount,
        fastestAvgSec: prev
          ? Math.min(prev.fastestAvgSec, avgSecPerQuestion)
          : avgSecPerQuestion,
        attempts: (prev?.attempts ?? 0) + 1,
        lastPlayedAt: savedSession.createdAt,
      };

      const shouldAutoAdvance =
        level === curr.currentLevel &&
        curr.currentLevel < 20 &&
        accuracyPct >= 90 &&
        unansweredCount === 0;

      return {
        currentLevel: shouldAutoAdvance ? curr.currentLevel + 1 : curr.currentLevel,
        bestScores: {
          ...curr.bestScores,
          [key]: nextBest,
        },
      };
    });

    return NextResponse.json(
      { session: savedSession, profile: updatedProfile },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save session";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
