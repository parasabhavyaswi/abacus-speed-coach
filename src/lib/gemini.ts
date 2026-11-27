import { getLevelDefinition, getOperationLabel } from "@/lib/levels";
import {
  ALLOWED_QUESTION_COUNTS,
  type GeminiCoachAnalysis,
  type OperationTag,
  type QuestionAttempt,
  type QuestionCountOption,
  type TestSessionRecord,
} from "@/types/abacus";

const GEMINI_MODEL = "gemini-2.5-flash";

interface OpBreakdown {
  operationType: OperationTag;
  topicLabel: string;
  attempts: number;
  correct: number;
  accuracyPct: number;
  avgSec: number;
  targetSec: number;
}

function summarizeSessionMetrics(session: TestSessionRecord) {
  const results = session.questionResults || [];
  const opMap = new Map<OperationTag, QuestionAttempt[]>();
  for (const r of results) {
    const arr = opMap.get(r.operationType) || [];
    arr.push(r);
    opMap.set(r.operationType, arr);
  }

  const opBreakdown: OpBreakdown[] = Array.from(opMap.entries()).map(
    ([op, items]) => {
      const answered = items.filter((i) => !i.isUnanswered);
      const correct = items.filter((i) => i.isCorrect).length;
      const avgSec =
        answered.length > 0
          ? answered.reduce((s, i) => s + i.timeSpentSec, 0) / answered.length
          : session.avgSecPerQuestion;
      const targetSec = items[0]?.targetSec ?? session.targetSecPerQuestion;
      return {
        operationType: op,
        topicLabel: getOperationLabel(op),
        attempts: items.length,
        correct,
        accuracyPct: Math.round((correct / Math.max(1, items.length)) * 100),
        avgSec: Number(avgSec.toFixed(2)),
        targetSec,
      };
    }
  );

  const midpoint = Math.floor(results.length / 2);
  const firstHalf = results.slice(0, midpoint);
  const secondHalf = results.slice(midpoint);

  const halfStats = (arr: QuestionAttempt[]) => {
    if (arr.length === 0) return { accuracyPct: 0, avgSec: 0 };
    const corr = arr.filter((i) => i.isCorrect).length;
    const ans = arr.filter((i) => !i.isUnanswered);
    const avg =
      ans.length > 0
        ? ans.reduce((s, i) => s + i.timeSpentSec, 0) / ans.length
        : 0;
    return {
      accuracyPct: Math.round((corr / arr.length) * 100),
      avgSec: Number(avg.toFixed(2)),
    };
  };

  const firstStats = halfStats(firstHalf);
  const secondStats = halfStats(secondHalf);

  const slowestQuestions = [...results]
    .filter((r) => !r.isUnanswered)
    .sort((a, b) => b.timeSpentSec - a.timeSpentSec)
    .slice(0, 3)
    .map((q) => ({
      prompt: q.prompt,
      operationType: q.operationType,
      topicLabel: getOperationLabel(q.operationType),
      timeSpentSec: Number(q.timeSpentSec.toFixed(2)),
      targetSec: q.targetSec,
      isCorrect: q.isCorrect,
    }));

  // Detect common abacus error signatures (off by ±5, ±10, ±1, or sign flip)
  let offByFive = 0;
  let offByTen = 0;
  let offByOne = 0;
  let signErrors = 0;
  for (const r of results) {
    if (r.isCorrect || r.isUnanswered || r.userAnswer === null) continue;
    const diff = Math.abs(r.userAnswer - r.correctAnswer);
    if (r.userAnswer === -r.correctAnswer && r.correctAnswer !== 0) {
      signErrors++;
    } else if (Math.abs(diff - 5) < 0.001) {
      offByFive++;
    } else if (Math.abs(diff - 10) < 0.001) {
      offByTen++;
    } else if (Math.abs(diff - 1) < 0.001) {
      offByOne++;
    }
  }

  return {
    opBreakdown,
    firstHalf: firstStats,
    secondHalf: secondStats,
    slowestQuestions,
    errorSignatures: { offByFive, offByTen, offByOne, signErrors },
  };
}

function clampQuestionCount(val: number): QuestionCountOption {
  let closest: QuestionCountOption = ALLOWED_QUESTION_COUNTS[0];
  let bestDiff = Infinity;
  for (const opt of ALLOWED_QUESTION_COUNTS) {
    const diff = Math.abs(opt - val);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = opt;
    }
  }
  return closest;
}

export function buildFallbackCoachAnalysis(
  session: TestSessionRecord,
  recentSessions: TestSessionRecord[],
  fallbackReason?: string
): GeminiCoachAnalysis {
  const metrics = summarizeSessionMetrics(session);
  const def = getLevelDefinition(session.level);

  const slowOps = [...metrics.opBreakdown].sort(
    (a, b) => b.avgSec / b.targetSec - a.avgSec / a.targetSec
  );
  const weakOps = [...metrics.opBreakdown].sort(
    (a, b) => a.accuracyPct - b.accuracyPct
  );

  const slowestOp = slowOps[0];
  const weakestOp = weakOps[0];

  const lateSlowdown =
    metrics.secondHalf.avgSec > metrics.firstHalf.avgSec * 1.18 &&
    session.questionCount >= 20;
  const lateAccuracyDrop =
    metrics.firstHalf.accuracyPct - metrics.secondHalf.accuracyPct >= 12;

  const slowParts: string[] = [];
  if (session.avgSecPerQuestion > session.targetSecPerQuestion * 1.1) {
    slowParts.push(
      `Overall pace on ${session.conceptLabel || `Level ${session.level}`} (${session.avgSecPerQuestion.toFixed(1)}s/Q) was slower than target (${session.targetSecPerQuestion.toFixed(1)}s/Q).`
    );
  } else {
    slowParts.push(
      `Pace on ${session.conceptLabel || `Level ${session.level}`} was on target at ${session.avgSecPerQuestion.toFixed(1)}s/Q (target ${session.targetSecPerQuestion.toFixed(1)}s/Q).`
    );
  }
  if (slowestOp && slowestOp.avgSec > slowestOp.targetSec) {
    slowParts.push(
      `Slowest topic: ${slowestOp.topicLabel} averaging ${slowestOp.avgSec.toFixed(1)}s/Q.`
    );
  }
  if (lateSlowdown) {
    slowParts.push(
      `Fatigue appeared in the second half (${metrics.firstHalf.avgSec.toFixed(1)}s/Q → ${metrics.secondHalf.avgSec.toFixed(1)}s/Q).`
    );
  }
  if (session.unansweredCount > 0) {
    slowParts.push(
      `${session.unansweredCount} questions were left unanswered before the timer expired.`
    );
  }

  const improveParts: string[] = [];
  if (weakestOp && weakestOp.accuracyPct < 85) {
    improveParts.push(
      `Drill ${weakestOp.topicLabel} (${weakestOp.accuracyPct}% accuracy).`
    );
  }
  if (metrics.errorSignatures.offByFive > 0) {
    improveParts.push(
      `Detected ${metrics.errorSignatures.offByFive} error(s) off by 5 — double-check upper heaven bead (±5 Small Friends) resets.`
    );
  }
  if (metrics.errorSignatures.offByTen > 0) {
    improveParts.push(
      `Detected ${metrics.errorSignatures.offByTen} error(s) off by 10 — watch tens-rod carry/borrow transitions.`
    );
  }
  if (metrics.errorSignatures.signErrors > 0) {
    improveParts.push(
      `Detected ${metrics.errorSignatures.signErrors} sign flip error(s) on negative crossings.`
    );
  }
  if (lateAccuracyDrop) {
    improveParts.push(
      `Second-half accuracy dropped from ${metrics.firstHalf.accuracyPct}% to ${metrics.secondHalf.accuracyPct}%.`
    );
  }
  if (improveParts.length === 0) {
    improveParts.push(
      `Strong control of ${session.conceptLabel || def.title}; keep sharpening mental visualization speed while keeping ≥90% accuracy.`
    );
  }

  let recommendation: "level_up" | "repeat_level" | "step_back" = "repeat_level";
  let recommendedLevel = session.level;
  let recommendedQuestionCount: QuestionCountOption = session.questionCount;

  const fastEnough =
    session.avgSecPerQuestion <= session.targetSecPerQuestion * 1.15;

  if (session.accuracyPct >= 90 && fastEnough && session.unansweredCount === 0) {
    recommendation = session.level < 20 ? "level_up" : "repeat_level";
    recommendedLevel = Math.min(20, session.level + 1);
    recommendedQuestionCount = clampQuestionCount(
      Math.min(100, Math.max(20, session.questionCount))
    );
  } else if (session.accuracyPct < 65 && session.level > 1) {
    recommendation = "step_back";
    recommendedLevel = session.level - 1;
    recommendedQuestionCount = clampQuestionCount(Math.min(30, session.questionCount));
  } else {
    recommendation = "repeat_level";
    recommendedLevel = session.level;
    recommendedQuestionCount =
      session.accuracyPct < 80
        ? clampQuestionCount(Math.min(30, session.questionCount))
        : clampQuestionCount(Math.min(100, session.questionCount + 10));
  }

  const actionableSteps: string[] = [];
  if (recommendation === "level_up") {
    actionableSteps.push(
      `Ready to advance from Level ${session.level} to Level ${recommendedLevel}! Start with a ${recommendedQuestionCount}-question Countdown set.`
    );
  } else if (recommendation === "step_back") {
    actionableSteps.push(
      `Consolidate at Level ${recommendedLevel} with a ${recommendedQuestionCount}-question Stopwatch warm-up until accuracy exceeds 90%.`
    );
  } else {
    actionableSteps.push(
      `Repeat ${session.conceptLabel || `Level ${session.level}`} with ${recommendedQuestionCount} questions (${
        session.accuracyPct < 85
          ? "Stopwatch mode for clean bead form"
          : "Countdown mode to push speed"
      }).`
    );
  }

  if (slowestOp) {
    actionableSteps.push(
      `Focus on ${slowestOp.topicLabel}: trim ${(
        Math.max(0.5, slowestOp.avgSec - slowestOp.targetSec * 0.9)
      ).toFixed(1)}s per question using targeted topic drills.`
    );
  }

  if (recentSessions.length >= 2) {
    const prev = recentSessions[0];
    const deltaAcc = session.accuracyPct - prev.accuracyPct;
    actionableSteps.push(
      `Trend vs prior session (${prev.conceptLabel || `Level ${prev.level}`}): accuracy ${
        deltaAcc >= 0 ? `+${deltaAcc.toFixed(1)}%` : `${deltaAcc.toFixed(1)}%`
      }.`
    );
  }

  const weakTags: string[] = [];
  if (weakestOp && weakestOp.accuracyPct < 88) weakTags.push(weakestOp.topicLabel);
  if (session.avgSecPerQuestion > session.targetSecPerQuestion * 1.15)
    weakTags.push("pacing");
  if (lateSlowdown || lateAccuracyDrop) weakTags.push("endurance");
  if (metrics.errorSignatures.offByFive > 0) weakTags.push("±5-friends");
  if (metrics.errorSignatures.offByTen > 0) weakTags.push("±10-carry");
  if (weakTags.length === 0) weakTags.push("none-major");

  const weakAreasTag = weakTags.slice(0, 3).join(", ");
  const summaryNote =
    recommendation === "level_up"
      ? `Ready for Level ${recommendedLevel} (${recommendedQuestionCount}Q). ${improveParts[0]}`
      : `Repeat L${recommendedLevel} (${recommendedQuestionCount}Q): ${improveParts[0]}`;

  return {
    source: "fallback",
    model: "rule-based-fallback",
    whereSlow: slowParts.join(" "),
    whereToImprove: improveParts.join(" "),
    actionableSteps,
    recommendation,
    recommendedLevel,
    recommendedQuestionCount,
    weakAreasTag,
    summaryNote: summaryNote.slice(0, 180),
    generatedAt: new Date().toISOString(),
    fallbackReason,
  };
}

export async function analyzeSessionWithGemini(
  session: TestSessionRecord,
  recentSessions: TestSessionRecord[]
): Promise<GeminiCoachAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your-gemini-api-key") {
    return buildFallbackCoachAnalysis(
      session,
      recentSessions,
      "GEMINI_API_KEY is not configured; using built-in abacus diagnostic coach."
    );
  }

  const levelDef = getLevelDefinition(session.level);
  const metrics = summarizeSessionMetrics(session);
  const recentRows = recentSessions.slice(0, 5).map((r) => ({
    date: r.createdAt.slice(0, 10),
    level: r.level,
    concept: r.conceptLabel,
    questionCount: r.questionCount,
    accuracyPct: r.accuracyPct,
    avgSecPerQuestion: r.avgSecPerQuestion,
    weakAreas: r.weakAreas,
  }));

  const payload = {
    profileName: session.profileName,
    currentSession: {
      level: session.level,
      levelTitle: levelDef.title,
      tier: levelDef.tier,
      conceptKey: session.conceptKey,
      conceptLabel: session.conceptLabel,
      questionCount: session.questionCount,
      timerMode: session.timerMode,
      score: session.score,
      correctCount: session.correctCount,
      incorrectCount: session.incorrectCount,
      unansweredCount: session.unansweredCount,
      accuracyPct: session.accuracyPct,
      totalTimeSec: session.totalTimeSec,
      avgSecPerQuestion: session.avgSecPerQuestion,
      targetSecPerQuestion: session.targetSecPerQuestion,
      timedOut: session.timedOut,
      conceptOperationBreakdown: metrics.opBreakdown,
      firstHalf: metrics.firstHalf,
      secondHalf: metrics.secondHalf,
      slowestQuestions: metrics.slowestQuestions,
      errorSignatures: metrics.errorSignatures,
    },
    recentProfileHistory: recentRows,
  };

  const systemPrompt = `You are an expert Soroban Abacus & Mental Arithmetic (Anzan) coach trained on Viswam Edutech Level 5 Seniors (2D 5/7 rows, 3D/4D 5 rows, 2x2/3x1/4x1 mult, 2÷1/3÷1/4÷1 div, Visualization) and Levels 6-20 progression.
Analyze this student's completed session and respond ONLY with valid JSON matching this exact schema:
{
  "whereSlow": "1-2 concise sentences identifying which exact concept, row count, digit length, or topic (e.g. 2-Digit 7 Rows, 4-Digit 5 Rows, 2x2 Multiplication, 4÷1 Division, Visualization, or late-session fatigue) slowed the student down.",
  "whereToImprove": "1-2 concise sentences identifying specific abacus/mental bottlenecks and explicitly stating whether they are ready to advance from Level ${session.level} to Level ${Math.min(20, session.level + 1)} or should drill a specific concept first.",
  "actionableSteps": ["2 to 4 short concrete practice instructions naming specific Concept/Topic, Level (1-20), Question Count (10-100), and Timer Mode (Countdown or Stopwatch)."],
  "recommendation": "level_up | repeat_level | step_back",
  "recommendedLevel": <integer 1..20>,
  "recommendedQuestionCount": <one of 10,20,30,40,50,60,70,80,90,100>,
  "weakAreasTag": "2-4 short comma-separated tags for spreadsheet cell (e.g. '2D-7-Rows, 4÷1-Div')",
  "summaryNote": "Max 150 chars crisp coach note for the Excel/Score Sheet AI Improvement Notes column."
}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${systemPrompt}\n\nSession Telemetry:\n${JSON.stringify(
                    payload
                  )}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 650,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      return buildFallbackCoachAnalysis(
        session,
        recentSessions,
        `Gemini API HTTP ${response.status}${errText ? `: ${errText.slice(0, 120)}` : ""}`
      );
    }

    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      return buildFallbackCoachAnalysis(
        session,
        recentSessions,
        "Gemini returned empty content; used fallback coach."
      );
    }

    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as Partial<GeminiCoachAnalysis>;
    const rec =
      parsed.recommendation === "level_up" ||
      parsed.recommendation === "step_back" ||
      parsed.recommendation === "repeat_level"
        ? parsed.recommendation
        : "repeat_level";

    return {
      source: "gemini",
      model: GEMINI_MODEL,
      whereSlow:
        parsed.whereSlow ||
        "No major speed bottleneck detected in this session.",
      whereToImprove:
        parsed.whereToImprove ||
        "Maintain consistent bead visualization accuracy.",
      actionableSteps:
        Array.isArray(parsed.actionableSteps) && parsed.actionableSteps.length > 0
          ? parsed.actionableSteps.slice(0, 4).map(String)
          : [
              `Practice ${session.conceptLabel} with ${session.questionCount} questions in Countdown mode.`,
            ],
      recommendation: rec,
      recommendedLevel: Math.max(
        1,
        Math.min(20, Math.round(Number(parsed.recommendedLevel) || session.level))
      ),
      recommendedQuestionCount: clampQuestionCount(
        Number(parsed.recommendedQuestionCount) || session.questionCount
      ),
      weakAreasTag: String(parsed.weakAreasTag || "general-pace").slice(0, 80),
      summaryNote: String(
        parsed.summaryNote ||
          `L${session.level} ${session.accuracyPct}% (${session.avgSecPerQuestion}s/Q)`
      ).slice(0, 180),
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    return buildFallbackCoachAnalysis(
      session,
      recentSessions,
      `Gemini unavailable (${message}); used fallback coach.`
    );
  }
}
