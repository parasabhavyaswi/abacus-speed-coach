import { describe, expect, it } from "vitest";
import { buildSessionsCsv } from "@/lib/csv";
import {
  hashPin,
  isValidPin,
  signProfileToken,
  verifyPin,
  verifyProfileToken,
} from "@/lib/crypto";
import { buildFallbackCoachAnalysis } from "@/lib/gemini";
import {
  LEVELS,
  generateQuestions,
  getLevelDefinition,
  getRecommendedCountdownSec,
} from "@/lib/levels";
import { ALLOWED_QUESTION_COUNTS, type TestSessionRecord } from "@/types/abacus";

describe("PIN security & signed session tokens", () => {
  it("validates strictly 4-digit numeric PINs", () => {
    expect(isValidPin("1234")).toBe(true);
    expect(isValidPin("0009")).toBe(true);
    expect(isValidPin("123")).toBe(false);
    expect(isValidPin("12345")).toBe(false);
    expect(isValidPin("12a4")).toBe(false);
  });

  it("hashes and verifies PINs with salt", () => {
    const hash1 = hashPin("4821");
    const hash2 = hashPin("4821");
    expect(hash1).not.toBe(hash2);
    expect(verifyPin("4821", hash1)).toBe(true);
    expect(verifyPin("4822", hash1)).toBe(false);
  });

  it("signs and verifies profile tokens", () => {
    const token = signProfileToken("profile-abc");
    const verified = verifyProfileToken(token);
    expect(verified?.profileId).toBe("profile-abc");
    expect(verifyProfileToken(`${token}tampered`)).toBeNull();
  });
});

describe("Levels 1 to 20 progression & question generator", () => {
  it("defines all 20 distinct levels cleanly", () => {
    expect(LEVELS).toHaveLength(20);
    for (let lvl = 1; lvl <= 20; lvl++) {
      const def = getLevelDefinition(lvl);
      expect(def.level).toBe(lvl);
      expect(def.operations.length).toBeGreaterThan(0);
    }
  });

  it("generates exact requested question counts (10 to 100) for any level", () => {
    for (const count of ALLOWED_QUESTION_COUNTS) {
      const qs = generateQuestions(7, count);
      expect(qs).toHaveLength(count);
      expect(qs[0].index).toBe(0);
      expect(qs[count - 1].index).toBe(count - 1);
    }
  });

  it("produces valid numeric answers across all 20 levels", () => {
    for (let lvl = 1; lvl <= 20; lvl++) {
      const qs = generateQuestions(lvl, 20);
      for (const q of qs) {
        expect(Number.isFinite(q.correctAnswer)).toBe(true);
        expect(q.prompt.length).toBeGreaterThan(0);
        if (lvl === 1) {
          expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
          expect(q.correctAnswer).toBeLessThanOrEqual(9);
        }
      }
    }
  });

  it("scales recommended countdown timer proportionally with question count", () => {
    const t10 = getRecommendedCountdownSec(5, 10);
    const t100 = getRecommendedCountdownSec(5, 100);
    expect(t100).toBeGreaterThan(t10 * 8);
  });
});

describe("CSV export & fallback AI coach", () => {
  const sampleSession: TestSessionRecord = {
    id: "sess-1",
    profileId: "prof-1",
    profileName: "Aarav",
    level: 8,
    questionCount: 20,
    timerMode: "countdown",
    countdownLimitSec: 150,
    score: 16,
    correctCount: 16,
    incorrectCount: 4,
    unansweredCount: 0,
    accuracyPct: 80,
    totalTimeSec: 132.4,
    avgSecPerQuestion: 6.62,
    targetSecPerQuestion: 7.5,
    timedOut: false,
    weakAreas: "mult-2x1",
    aiNotes: "Practice 2x1 left-to-right rod placement.",
    aiAnalysis: null,
    questionResults: [
      {
        questionId: "q1",
        index: 0,
        prompt: "45 × 7",
        operationType: "mult-2x1",
        correctAnswer: 315,
        userAnswer: 305,
        isCorrect: false,
        isUnanswered: false,
        timeSpentSec: 9.2,
        targetSec: 7.5,
      },
      {
        questionId: "q2",
        index: 1,
        prompt: "240 + 135 - 110",
        operationType: "3d-add-sub",
        correctAnswer: 265,
        userAnswer: 265,
        isCorrect: true,
        isUnanswered: false,
        timeSpentSec: 5.1,
        targetSec: 7.5,
      },
    ],
    createdAt: "2026-11-27T12:30:00.000Z",
  };

  it("builds Excel-compatible CSV with BOM and headers", () => {
    const csv = buildSessionsCsv([sampleSession]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Date/Time,Profile Name,Level,Question Count");
    expect(csv).toContain("Aarav,Level 8,20,Countdown,16/20");
  });

  it("produces structured fallback coach recommendations", () => {
    const coach = buildFallbackCoachAnalysis(sampleSession, []);
    expect(coach.source).toBe("fallback");
    expect(coach.whereSlow.length).toBeGreaterThan(10);
    expect(coach.whereToImprove.length).toBeGreaterThan(10);
    expect(coach.actionableSteps.length).toBeGreaterThan(0);
    expect(coach.recommendedLevel).toBeGreaterThanOrEqual(1);
    expect(coach.recommendedLevel).toBeLessThanOrEqual(20);
  });
});
