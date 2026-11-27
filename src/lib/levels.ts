import type {
  LevelDefinition,
  OperationTag,
  QuestionCountOption,
  QuestionItem,
} from "@/types/abacus";

export const LEVELS: LevelDefinition[] = [
  {
    level: 1,
    title: "Direct Bead Basics",
    tier: "Foundation",
    description: "1-digit direct addition & subtraction without carry or borrow (values stay 0-9).",
    focusSkills: ["Upper/Lower bead posture", "Direct +1 to +4 & +5", "Mental bead image 0-9"],
    operations: ["direct-add-sub"],
    targetSecPerQuestion: 7.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 2,
    title: "Small Friends (±5)",
    tier: "Foundation",
    description: "5-complement bead moves (+4=+5-1, -3=-5+2) across 3-row 1-digit drills.",
    focusSkills: ["+5 complements", "-5 complements", "Thumb & index rhythm"],
    operations: ["small-friends", "direct-add-sub"],
    targetSecPerQuestion: 6.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 3,
    title: "Big Friends (±10)",
    tier: "Foundation",
    description: "10-complement carries and borrows across tens rod with 1-to-2 digit sequences.",
    focusSkills: ["+10 carry friends", "-10 borrow friends", "Two-rod transitions"],
    operations: ["big-friends", "small-friends"],
    targetSecPerQuestion: 6.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 4,
    title: "Combination Friends & 2-Digit Start",
    tier: "Foundation",
    description: "Mixed ±5 and ±10 combination moves with clean 2-digit 3-row addition & subtraction.",
    focusSkills: ["Combination +6 to +9", "2-digit rod tracking", "Zero-hesitation carry"],
    operations: ["carry-borrow-2d", "big-friends"],
    targetSecPerQuestion: 6.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 5,
    title: "2-Digit Fluency (4 Rows)",
    tier: "Elementary",
    description: "4-row 2-digit mixed addition & subtraction building stamina past Level 5.",
    focusSkills: ["4-row 2-digit retention", "Sequential carry/borrow", "Steady cadence"],
    operations: ["carry-borrow-2d", "speed-chain"],
    targetSecPerQuestion: 6.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 6,
    title: "Fast 2-Digit Chains (5-6 Rows)",
    tier: "Elementary",
    description: "Extended 5-to-6 row 2-digit speed chains pushing mental Anzan visualization.",
    focusSkills: ["5-6 row endurance", "Late-question accuracy", "Rapid bead clearing"],
    operations: ["speed-chain", "carry-borrow-2d"],
    targetSecPerQuestion: 7.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 7,
    title: "3-Digit Foundation Add & Sub",
    tier: "Elementary",
    description: "Hundreds-rod mastery with 3-row 3-digit addition and subtraction.",
    focusSkills: ["Hundreds place alignment", "Multi-rod carry", "3-digit mental snapshot"],
    operations: ["3d-add-sub"],
    targetSecPerQuestion: 7.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 8,
    title: "3-Digit Speed & 2×1 Multiplication",
    tier: "Elementary",
    description: "4-row 3-digit add/sub paired with foundational 2-digit × 1-digit multiplication.",
    focusSkills: ["Left-to-right 2×1 mult", "3-digit 4-row accuracy", "Mode switching"],
    operations: ["3d-add-sub", "mult-2x1"],
    targetSecPerQuestion: 7.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 9,
    title: "Multiplication Mastery (2×1 & 3×1)",
    tier: "Intermediate",
    description: "Rapid 2×1 and 3×1 multiplication mixed with brisk 3-digit chains.",
    focusSkills: ["3×1 rod placement", "Partial product stacking", "Zero-placeholder control"],
    operations: ["mult-2x1", "mult-3x1", "3d-add-sub"],
    targetSecPerQuestion: 7.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 10,
    title: "Exact Division & Mixed Arithmetic",
    tier: "Intermediate",
    description: "2-to-3 digit ÷ 1-digit exact division alongside 3-digit add/sub and 3×1 mult.",
    focusSkills: ["Abacus division quotient", "Remainder subtraction", "Cross-operation agility"],
    operations: ["div-exact", "mult-3x1", "3d-add-sub"],
    targetSecPerQuestion: 7.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 11,
    title: "2×2 Multiplication & 4-Digit Add/Sub",
    tier: "Intermediate",
    description: "Thousands-rod 4-digit add/sub and two-digit × two-digit multiplication.",
    focusSkills: ["2×2 cross-multiplication", "4-digit carry cascades", "Rod anchoring"],
    operations: ["mult-2x2", "4d-add-sub"],
    targetSecPerQuestion: 8.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 12,
    title: "Multi-Digit Division & 4-Digit Chains",
    tier: "Intermediate",
    description: "3-to-4 digit ÷ 1-or-2 digit exact division with 4-digit multi-row drills.",
    focusSkills: ["2-digit divisor estimation", "4-digit 4-row stamina", "Division speed"],
    operations: ["div-exact", "4d-add-sub", "mult-2x2"],
    targetSecPerQuestion: 9.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 13,
    title: "Decimals Precision",
    tier: "Advanced",
    description: "Decimal point alignment across 1- and 2-decimal-place addition and subtraction.",
    focusSkills: ["Fixed-unit rod anchoring", "Tenths & hundredths alignment", "Decimal rounding avoidance"],
    operations: ["decimals", "3d-add-sub"],
    targetSecPerQuestion: 8.0,
    allowDecimals: true,
    allowNegatives: false,
  },
  {
    level: 14,
    title: "Signed & Negative Arithmetic",
    tier: "Advanced",
    description: "Directed arithmetic where running totals and final answers cross below zero.",
    focusSkills: ["Complement inversion for negatives", "Sign flipping accuracy", "4-row signed chains"],
    operations: ["negatives", "carry-borrow-2d"],
    targetSecPerQuestion: 7.5,
    allowDecimals: false,
    allowNegatives: true,
  },
  {
    level: 15,
    title: "High-Speed 2-Digit 8-Row Sprints",
    tier: "Advanced",
    description: "High-tempo 8-row 2-digit speed chains built for mental Anzan endurance.",
    focusSkills: ["8-row focus lock", "Sub-second per-row mental flip", "Fatigue resistance"],
    operations: ["speed-chain", "flash-mental"],
    targetSecPerQuestion: 8.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 16,
    title: "3×2 Multiplication & Decimal Mult",
    tier: "Advanced",
    description: "Heavy 3-digit × 2-digit multiplication and decimal × whole-number problems.",
    focusSkills: ["3×2 partial product tracking", "Decimal shift accuracy", "Large-rod bookkeeping"],
    operations: ["mult-3x2", "decimals", "mult-2x2"],
    targetSecPerQuestion: 10.0,
    allowDecimals: true,
    allowNegatives: false,
  },
  {
    level: 17,
    title: "5-Digit Add/Sub & 4÷2 Division",
    tier: "Master",
    description: "Ten-thousands rod 5-digit add/sub combined with 4-digit ÷ 2-digit exact division.",
    focusSkills: ["5-digit visual memory", "2-digit quotient trial revision", "Zero-error shifting"],
    operations: ["5d-add-sub", "div-exact"],
    targetSecPerQuestion: 10.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 18,
    title: "Mixed Masters (Decimals, Negatives, Mult)",
    tier: "Master",
    description: "All-around championship mix: signed chains, decimal ops, 3×2 mult, and division.",
    focusSkills: ["Instant mode switching", "Signed + decimal accuracy", "High-pressure pacing"],
    operations: ["decimals", "negatives", "mult-3x2", "div-exact"],
    targetSecPerQuestion: 9.5,
    allowDecimals: true,
    allowNegatives: true,
  },
  {
    level: 19,
    title: "Grandmaster 3-Digit Speed Chains",
    tier: "Master",
    description: "6-row 3-digit rapid Anzan chains mixed with 3×2 multiplication sprints.",
    focusSkills: ["6-row 3-digit visualization", "Consistent split times", "Peak mental bandwidth"],
    operations: ["flash-mental", "3d-add-sub", "mult-3x2"],
    targetSecPerQuestion: 9.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 20,
    title: "Champion Anzan (Level 20)",
    tier: "Master",
    description: "4-digit 5-row mental sprints, 3×2 mult, 4÷2 division, and decimal/signed chains.",
    focusSkills: ["Elite multi-rod memory", "Tournament speed & precision", "Zero-hesitation switching"],
    operations: ["flash-mental", "4d-add-sub", "mult-3x2", "div-exact", "decimals", "negatives"],
    targetSecPerQuestion: 10.0,
    allowDecimals: true,
    allowNegatives: true,
  },
];

export function getLevelDefinition(level: number): LevelDefinition {
  const clamped = Math.max(1, Math.min(20, Math.round(level)));
  return LEVELS[clamped - 1];
}

/**
 * Adapts the recommended countdown duration cleanly to both the level's pace
 * and the selected question count (10 to 100).
 * Slightly tighter buffer on shorter sprints, small stamina allowance on 70-100Q sets.
 */
export function getRecommendedCountdownSec(
  level: number,
  questionCount: QuestionCountOption
): number {
  const def = getLevelDefinition(level);
  const staminaFactor = questionCount >= 70 ? 1.05 : questionCount <= 20 ? 1.0 : 1.02;
  const raw = Math.round(def.targetSecPerQuestion * questionCount * staminaFactor);
  // Round to nearest 5 seconds for clean timer display
  return Math.max(30, Math.round(raw / 5) * 5);
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

/**
 * Checks if adding/subtracting delta on a 1-digit column requires NO carry/borrow
 * and NO 5-complement swap (pure direct bead movement on a Soroban).
 */
function isDirectSorobanMove(current: number, delta: number): boolean {
  const next = current + delta;
  if (next < 0 || next > 9) return false;
  const curUpper = current >= 5 ? 1 : 0;
  const curLower = current % 5;
  const nextUpper = next >= 5 ? 1 : 0;
  const nextLower = next % 5;
  if (delta > 0) {
    return nextUpper >= curUpper && nextLower >= curLower;
  }
  return nextUpper <= curUpper && nextLower <= curLower;
}

function buildDirect1DigitChain(rowsCount: number): {
  rows: string[];
  answer: number;
} {
  let total = randInt(1, 8);
  const rows: string[] = [String(total)];

  for (let i = 1; i < rowsCount; i++) {
    const candidates: number[] = [];
    for (let d = -9; d <= 9; d++) {
      if (d !== 0 && isDirectSorobanMove(total, d)) {
        candidates.push(d);
      }
    }
    const delta = candidates.length > 0 ? pick(candidates) : 1;
    total += delta;
    rows.push(delta > 0 ? `+ ${delta}` : `- ${Math.abs(delta)}`);
  }

  return { rows, answer: total };
}

function buildSmallFriend1DigitChain(rowsCount: number): {
  rows: string[];
  answer: number;
} {
  // Encourage +/-5 complement transitions while keeping sum in 0..9
  let total = randInt(2, 7);
  const rows: string[] = [String(total)];
  let usedSmallFriend = false;

  for (let i = 1; i < rowsCount; i++) {
    const sfCandidates: number[] = [];
    const anyCandidates: number[] = [];
    for (let d = -4; d <= 4; d++) {
      if (d === 0) continue;
      const next = total + d;
      if (next >= 0 && next <= 9) {
        anyCandidates.push(d);
        if (!isDirectSorobanMove(total, d)) {
          sfCandidates.push(d);
        }
      }
    }
    const pool = sfCandidates.length > 0 ? sfCandidates : anyCandidates;
    const delta = pool.length > 0 ? pick(pool) : 1;
    if (!isDirectSorobanMove(total, delta)) usedSmallFriend = true;
    total += delta;
    rows.push(delta > 0 ? `+ ${delta}` : `- ${Math.abs(delta)}`);
  }

  if (!usedSmallFriend && total >= 3 && total <= 4) {
    total += 2;
    rows.push("+ 2");
  }

  return { rows, answer: total };
}

function buildIntegerChain(options: {
  rowsCount: number;
  minVal: number;
  maxVal: number;
  allowNegativeRunning: boolean;
  allowNegativeFinal: boolean;
}): { rows: string[]; answer: number } {
  const { rowsCount, minVal, maxVal, allowNegativeRunning, allowNegativeFinal } =
    options;
  let total = randInt(minVal, maxVal);
  const rows: string[] = [String(total)];

  for (let i = 1; i < rowsCount; i++) {
    const isSub = Math.random() < 0.44;
    let mag = randInt(minVal, maxVal);
    if (isSub && !allowNegativeRunning && total - mag < 0) {
      if (total > minVal) {
        mag = randInt(minVal, Math.min(maxVal, total));
      } else {
        // Switch to addition so total stays non-negative
        total += mag;
        rows.push(`+ ${mag}`);
        continue;
      }
    }
    if (isSub) {
      total -= mag;
      rows.push(`- ${mag}`);
    } else {
      total += mag;
      rows.push(`+ ${mag}`);
    }
  }

  if (!allowNegativeFinal && total < 0) {
    const fix = Math.abs(total) + randInt(minVal, Math.max(minVal, Math.floor(maxVal / 2)));
    total += fix;
    rows.push(`+ ${fix}`);
  }

  return { rows, answer: total };
}

function buildDecimalChain(
  rowsCount: number,
  decimals: 1 | 2,
  maxWhole: number,
  allowNegatives: boolean
): { rows: string[]; answer: number } {
  const factor = Math.pow(10, decimals);
  const minScaled = factor; // at least 1.0
  const maxScaled = maxWhole * factor;
  let totalScaled = randInt(minScaled, maxScaled);
  const fmt = (s: number) => (s / factor).toFixed(decimals);
  const rows: string[] = [fmt(totalScaled)];

  for (let i = 1; i < rowsCount; i++) {
    const isSub = Math.random() < 0.45;
    let magScaled = randInt(Math.floor(factor * 0.2), maxScaled);
    if (isSub && !allowNegatives && totalScaled - magScaled < 0) {
      if (totalScaled > factor) {
        magScaled = randInt(Math.floor(factor * 0.2), totalScaled);
      } else {
        totalScaled += magScaled;
        rows.push(`+ ${fmt(magScaled)}`);
        continue;
      }
    }
    if (isSub) {
      totalScaled -= magScaled;
      rows.push(`- ${fmt(magScaled)}`);
    } else {
      totalScaled += magScaled;
      rows.push(`+ ${fmt(magScaled)}`);
    }
  }

  return { rows, answer: roundTo(totalScaled / factor, decimals) };
}

function makeQuestionForOperation(
  level: number,
  op: OperationTag,
  index: number,
  targetSec: number
): QuestionItem {
  const id = `L${level}-Q${index + 1}-${Math.random().toString(36).slice(2, 7)}`;

  switch (op) {
    case "direct-add-sub": {
      const { rows, answer } = buildDirect1DigitChain(level === 1 ? randInt(2, 3) : 3);
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Direct bead move: keep upper (+5) and lower (+1) beads clean.",
        targetSec,
      };
    }

    case "small-friends": {
      const { rows, answer } = buildSmallFriend1DigitChain(level <= 2 ? 3 : 4);
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Use Small Friends (±5 complements: +4=+5-1, -3=-5+2).",
        targetSec,
      };
    }

    case "big-friends": {
      const { rows, answer } = buildIntegerChain({
        rowsCount: level <= 3 ? 3 : 4,
        minVal: 2,
        maxVal: level === 3 ? 19 : 29,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Use Big Friends (±10 complements across tens & units rods).",
        targetSec,
      };
    }

    case "carry-borrow-2d": {
      const rowsCount = level === 4 ? 3 : level === 5 ? 4 : 5;
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal: 12,
        maxVal: 98,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Anchor tens rod first, then apply carry/borrow on units.",
        targetSec,
      };
    }

    case "speed-chain": {
      const rowsCount = level >= 15 ? 8 : level >= 6 ? randInt(5, 6) : 4;
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal: 11,
        maxVal: 95,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Keep steady rhythm across all rows—don't pause mid-chain.",
        targetSec,
      };
    }

    case "3d-add-sub": {
      const rowsCount = level <= 7 ? 3 : level >= 19 ? 6 : 4;
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal: 105,
        maxVal: 989,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Work hundreds → tens → units smoothly from left to right.",
        targetSec,
      };
    }

    case "4d-add-sub": {
      const rowsCount = level >= 20 ? 5 : randInt(3, 4);
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal: 1020,
        maxVal: 9850,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Track thousands rod clearly before resolving carries.",
        targetSec,
      };
    }

    case "5d-add-sub": {
      const { rows, answer } = buildIntegerChain({
        rowsCount: 3,
        minVal: 10250,
        maxVal: 89500,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Chunk into ten-thousands + thousands while visualizing rods.",
        targetSec,
      };
    }

    case "mult-2x1": {
      const a = randInt(12, 98);
      const b = randInt(3, 9);
      const expr = `${a} × ${b}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: a * b,
        abacusHint: "Multiply tens×ones first, shift right 1 rod, add ones×ones.",
        targetSec,
      };
    }

    case "mult-3x1": {
      const a = randInt(112, 987);
      const b = randInt(3, 9);
      const expr = `${a} × ${b}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: a * b,
        abacusHint: "Count total digits (3+1=4 rods) and accumulate left to right.",
        targetSec,
      };
    }

    case "mult-2x2": {
      const a = randInt(12, 96);
      const b = randInt(12, 94);
      const expr = `${a} × ${b}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: a * b,
        abacusHint: "Keep 4-rod alignment: cross-add tens×units partial products.",
        targetSec,
      };
    }

    case "mult-3x2": {
      const a = randInt(115, 965);
      const b = randInt(12, 89);
      const expr = `${a} × ${b}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: a * b,
        abacusHint: "Use 5-rod starting anchor; clear each partial product cleanly.",
        targetSec,
      };
    }

    case "div-exact": {
      const twoDigitDivisor = level >= 12;
      const divisor = twoDigitDivisor ? randInt(11, 39) : randInt(3, 9);
      const quotient = twoDigitDivisor
        ? randInt(14, level >= 17 ? 180 : 95)
        : randInt(15, level >= 12 ? 320 : 120);
      const dividend = divisor * quotient;
      const expr = `${dividend} ÷ ${divisor}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: quotient,
        abacusHint: "Estimate leading quotient digit on abacus, subtract product, shift.",
        targetSec,
      };
    }

    case "decimals": {
      if (level >= 16 && Math.random() < 0.45) {
        const a = roundTo(randInt(12, 98) / 10, 1);
        const b = randInt(3, 18);
        const expr = `${a.toFixed(1)} × ${b}`;
        return {
          id,
          index,
          prompt: expr,
          rows: [expr],
          layout: "inline",
          operationType: op,
          correctAnswer: roundTo(a * b, 1),
          abacusHint: "Multiply integers first, then restore 1 decimal place.",
          targetSec,
        };
      }
      const decimals: 1 | 2 = level >= 16 ? 2 : 1;
      const { rows, answer } = buildDecimalChain(
        randInt(3, 4),
        decimals,
        level >= 16 ? 45 : 25,
        level >= 18
      );
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Fix the unit rod on the abacus before adding tenths/hundredths.",
        targetSec,
      };
    }

    case "negatives": {
      const { rows, answer } = buildIntegerChain({
        rowsCount: randInt(3, 5),
        minVal: level >= 18 ? 18 : 8,
        maxVal: level >= 18 ? 140 : 65,
        allowNegativeRunning: true,
        allowNegativeFinal: true,
      });
      // Ensure at least ~50% actually cross zero so user practices signed arithmetic
      if (answer >= 0 && Math.random() < 0.6) {
        const drop = answer + randInt(5, 35);
        rows.push(`- ${drop}`);
        return {
          id,
          index,
          prompt: rows.join(" "),
          rows,
          layout: "vertical",
          operationType: op,
          correctAnswer: answer - drop,
          abacusHint: "When subtracting past zero, invert using 10-complement + minus sign.",
          targetSec,
        };
      }
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Track sign flips carefully when crossing zero.",
        targetSec,
      };
    }

    case "flash-mental":
    default: {
      const is3Digit = level >= 19;
      const rowsCount = level >= 20 ? 5 : level >= 19 ? 6 : 8;
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal: is3Digit ? 120 : 15,
        maxVal: is3Digit ? 960 : 94,
        allowNegativeRunning: false,
        allowNegativeFinal: false,
      });
      return {
        id,
        index,
        prompt: rows.join(" "),
        rows,
        layout: "vertical",
        operationType: op,
        correctAnswer: answer,
        abacusHint: "Pure Anzan visualization: picture bead changes row by row.",
        targetSec,
      };
    }
  }
}

export function generateQuestions(
  level: number,
  count: QuestionCountOption
): QuestionItem[] {
  const def = getLevelDefinition(level);
  const questions: QuestionItem[] = [];

  for (let i = 0; i < count; i++) {
    const op = def.operations[i % def.operations.length];
    questions.push(makeQuestionForOperation(def.level, op, i, def.targetSecPerQuestion));
  }

  // Shuffle slightly while keeping balanced operation distribution
  for (let i = questions.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    const tmp = questions[i];
    questions[i] = questions[j];
    questions[j] = tmp;
  }

  return questions.map((q, idx) => ({ ...q, index: idx }));
}
