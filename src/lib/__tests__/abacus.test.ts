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
  getConceptDrill,
  getConceptsForLevel,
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

describe("Levels 1 to 20 & Viswam Level 5-6+ syllabus drills", () => {
  it("defines all 20 distinct levels cleanly", () => {
    expect(LEVELS).toHaveLength(20);
    for (let lvl = 1; lvl <= 20; lvl++) {
      const def = getLevelDefinition(lvl);
      expect(def.level).toBe(lvl);
      expect(def.operations.length).toBeGreaterThan(0);
      expect(getConceptsForLevel(lvl).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("includes all Viswam Level 5 Seniors concepts with accurate row/digit shapes", () => {
    const concepts = getConceptsForLevel(5);
    const keys = concepts.map((c) => c.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "mixed-exam",
        "2d-5r",
        "2d-7r",
        "3d-5r",
        "4d-5r",
        "mult-2x2",
        "mult-3x1",
        "mult-4x1",
        "div-concept-2x1",
        "div-3x1",
        "div-4x1",
        "visualization",
      ])
    );

    const q2d5 = generateQuestions(5, 10, "2d-5r");
    expect(q2d5.every((q) => q.rows.length === 5)).toBe(true);

    const q2d7 = generateQuestions(5, 10, "2d-7r");
    expect(q2d7.every((q) => q.rows.length === 7)).toBe(true);

    const q3d5 = generateQuestions(5, 10, "3d-5r");
    expect(q3d5.every((q) => q.rows.length === 5)).toBe(true);

    const q4d5 = generateQuestions(5, 10, "4d-5r");
    expect(q4d5.every((q) => q.rows.length === 5)).toBe(true);

    const qMult4x1 = generateQuestions(5, 10, "mult-4x1");
    expect(qMult4x1.every((q) => /^\d{4} × \d$/.test(q.prompt))).toBe(true);

    const qDiv4x1 = generateQuestions(5, 10, "div-4x1");
    expect(qDiv4x1.every((q) => /^\d{4} ÷ \d$/.test(q.prompt))).toBe(true);

    const qVis = generateQuestions(5, 10, "visualization");
    expect(qVis.every((q) => q.isVisualization === true)).toBe(true);
  });

  it("scales Level 6 beyond Level 5 cleanly", () => {
    const q6Chain = generateQuestions(6, 10, "2d-9r");
    expect(
      q6Chain.every((q) => q.rows.length >= 8 && q.rows.length <= 10)
    ).toBe(true);

    const q6Mult = generateQuestions(6, 10, "mult-3x2");
    expect(q6Mult.every((q) => /^\d{3} × \d{2}$/.test(q.prompt))).toBe(true);

    const q6Div = generateQuestions(6, 10, "div-4x2");
    expect(q6Div.every((q) => /^\d{4} ÷ \d{2}$/.test(q.prompt))).toBe(true);

    const c5Vis = getConceptDrill(5, "visualization");
    const c6Vis = getConceptDrill(6, "visualization");
    expect((c6Vis.flashMsPerRow ?? 9999) < (c5Vis.flashMsPerRow ?? 0)).toBe(
      true
    );
  });

  it("generates exact requested question counts (10 to 100) for any level", () => {
    for (const count of ALLOWED_QUESTION_COUNTS) {
      const qs = generateQuestions(5, count, "mixed-exam");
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
    const t10 = getRecommendedCountdownSec(5, 10, "2d-7r");
    const t100 = getRecommendedCountdownSec(5, 100, "2d-7r");
    expect(t100).toBeGreaterThan(t10 * 8);
  });
});

describe("CSV export & fallback AI coach", () => {
  const sampleSession: TestSessionRecord = {
    id: "sess-1",
    profileId: "prof-1",
    profileName: "Harshith",
    level: 5,
    conceptKey: "mixed-exam",
    conceptLabel: "Level 5 - Mixed / Exam Set",
    questionCount: 20,
    timerMode: "countdown",
    countdownLimitSec: 180,
    score: 17,
    correctCount: 17,
    incorrectCount: 3,
    unansweredCount: 0,
    accuracyPct: 85,
    totalTimeSec: 155.2,
    avgSecPerQuestion: 7.76,
    targetSecPerQuestion: 9.0,
    timedOut: false,
    weakAreas: "2-Digit 7 Rows",
    aiNotes: "Keep steady pace on 7-row chains.",
    aiAnalysis: null,
    questionResults: [
      {
        questionId: "q1",
        index: 0,
        prompt: "45 + 23 - 12 + 34 - 19 + 28 - 14",
        operationType: "add-2d-7r",
        correctAnswer: 85,
        userAnswer: 75,
        isCorrect: false,
        isUnanswered: false,
        timeSpentSec: 12.4,
        targetSec: 9.0,
      },
      {
        questionId: "q2",
        index: 1,
        prompt: "345 × 6",
        operationType: "mult-3x1",
        correctAnswer: 2070,
        userAnswer: 2070,
        isCorrect: true,
        isUnanswered: false,
        timeSpentSec: 6.1,
        targetSec: 9.0,
      },
    ],
    createdAt: "2026-11-27T12:30:00.000Z",
  };

  it("builds Excel-compatible CSV with Concept / Topic column", () => {
    const csv = buildSessionsCsv([sampleSession]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Date/Time,Profile Name,Level,Concept / Topic,Question Count");
    expect(csv).toContain(
      "Harshith,Level 5,Level 5 - Mixed / Exam Set,20,Countdown,17/20"
    );
  });

  it("produces structured fallback coach recommendations with topic labels", () => {
    const coach = buildFallbackCoachAnalysis(sampleSession, []);
    expect(coach.source).toBe("fallback");
    expect(coach.whereSlow).toContain("Level 5 - Mixed / Exam Set");
    expect(coach.whereToImprove).toContain("2-Digit 7 Rows");
    expect(coach.actionableSteps.length).toBeGreaterThan(0);
    expect(coach.recommendedLevel).toBeGreaterThanOrEqual(1);
    expect(coach.recommendedLevel).toBeLessThanOrEqual(20);
  });
});
