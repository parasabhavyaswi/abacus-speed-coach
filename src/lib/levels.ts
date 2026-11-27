import type {
  ConceptDrill,
  LevelDefinition,
  OperationTag,
  QuestionCountOption,
  QuestionItem,
} from "@/types/abacus";

export const OPERATION_LABELS: Record<OperationTag, string> = {
  "direct-add-sub": "Direct Bead Add/Sub",
  "small-friends": "Small Friends (±5)",
  "big-friends": "Big Friends (±10)",
  "carry-borrow-2d": "2-Digit Carry/Borrow",
  "add-2d-5r": "2-Digit 5 Rows",
  "add-2d-7r": "2-Digit 7 Rows",
  "add-2d-9r": "2-Digit 8–10 Rows",
  "add-3d-5r": "3-Digit 5+ Rows",
  "add-4d-5r": "4-Digit 5+ Rows",
  "add-5d": "5-Digit Multi-Row",
  "mult-2x1": "2×1 Multiplication",
  "mult-3x1": "3×1 Multiplication",
  "mult-4x1": "4×1 Multiplication",
  "mult-2x2": "2×2 Multiplication",
  "mult-3x2": "3×2 Multiplication",
  "mult-4x2": "4×2 Multiplication",
  "div-concept": "Division Concept",
  "div-2x1": "2÷1 Division",
  "div-3x1": "3÷1 Division",
  "div-4x1": "4÷1 Division",
  "div-4x2": "4÷2 Division",
  "div-5x2": "5÷2 Division",
  visualization: "Mental Visualization",
  decimals: "Decimal Arithmetic",
  negatives: "Signed / Negative Arithmetic",
  "speed-chain": "Speed Chains",
  "flash-mental": "Flash Anzan",
};

export function getOperationLabel(op: OperationTag): string {
  return OPERATION_LABELS[op] || op;
}

export const LEVELS: LevelDefinition[] = [
  {
    level: 1,
    title: "Direct Bead Basics",
    tier: "Foundation",
    description:
      "1-digit direct addition & subtraction without carry or borrow (values stay 0–9).",
    focusSkills: [
      "Upper/Lower bead posture",
      "Direct +1 to +4 & +5",
      "Mental bead image 0–9",
    ],
    operations: ["direct-add-sub"],
    targetSecPerQuestion: 7.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 2,
    title: "Small Friends (±5)",
    tier: "Foundation",
    description:
      "5-complement bead moves (+4=+5-1, -3=-5+2) across 3-row 1-digit drills.",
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
    description:
      "10-complement carries and borrows across tens rod with 1-to-2 digit sequences.",
    focusSkills: [
      "+10 carry friends",
      "-10 borrow friends",
      "Two-rod transitions",
    ],
    operations: ["big-friends", "small-friends"],
    targetSecPerQuestion: 6.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 4,
    title: "Combination Friends & 2-Digit Start",
    tier: "Foundation",
    description:
      "Mixed ±5 and ±10 combination moves with clean 2-digit 3-to-4 row addition & subtraction.",
    focusSkills: [
      "Combination +6 to +9",
      "2-digit rod tracking",
      "2×1 multiplication intro",
    ],
    operations: ["carry-borrow-2d", "big-friends", "mult-2x1"],
    targetSecPerQuestion: 6.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 5,
    title: "Level 5 Seniors (Viswam Syllabus)",
    tier: "Elementary",
    syllabusNote: "Viswam Edutech Level-5 Seniors",
    description:
      "Complete Level 5 mastery: 2-digit (5 & 7 rows), 3-digit (5 rows), 4-digit (5 rows), 2×2 / 3×1 / 4×1 multiplication, 2÷1 / 3÷1 / 4÷1 division, and mental Visualization.",
    focusSkills: [
      "2D 5 & 7 rows",
      "3D & 4D 5 rows",
      "2×2, 3×1, 4×1 Mult",
      "2÷1, 3÷1, 4÷1 Div",
      "Mental Visualization",
    ],
    operations: [
      "add-2d-5r",
      "add-2d-7r",
      "add-3d-5r",
      "add-4d-5r",
      "mult-2x2",
      "mult-3x1",
      "mult-4x1",
      "div-2x1",
      "div-3x1",
      "div-4x1",
      "visualization",
    ],
    targetSecPerQuestion: 9.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 6,
    title: "Level 6 Progression (Post-Level 5)",
    tier: "Elementary",
    syllabusNote: "Next step after Level 5 Seniors",
    description:
      "Scales smoothly beyond Level 5: 2-digit 8–10 rows, 3-digit & 4-digit 6-row chains, 3×2 & 4×2 multiplication, 4÷2 division, and faster Visualization.",
    focusSkills: [
      "2D 8–10 row stamina",
      "3D & 4D 6 rows",
      "3×2 & 4×2 Multiplication",
      "4÷2 Exact Division",
    ],
    operations: [
      "add-2d-9r",
      "add-3d-5r",
      "add-4d-5r",
      "mult-3x2",
      "mult-4x2",
      "div-4x2",
      "visualization",
    ],
    targetSecPerQuestion: 10.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 7,
    title: "Multi-Row 3D & 4D Fluency",
    tier: "Elementary",
    description:
      "Sustained 3-digit (6–7 rows) and 4-digit (5–6 rows) fluency alongside 3×2 multiplication and 4÷2 division.",
    focusSkills: [
      "Hundreds & thousands rod lock",
      "3×2 partial products",
      "Faster mental flash",
    ],
    operations: ["add-3d-5r", "add-4d-5r", "mult-3x2", "div-4x2", "visualization"],
    targetSecPerQuestion: 10.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 8,
    title: "High-Speed Chains & 4×2 Mult",
    tier: "Elementary",
    description:
      "Longer 2-digit 10-row speed chains paired with 4×2 multiplication and 4÷2 exact division.",
    focusSkills: [
      "10-row speed endurance",
      "4×2 rod anchoring",
      "Zero-placeholder accuracy",
    ],
    operations: ["add-2d-9r", "mult-4x2", "div-4x2", "visualization"],
    targetSecPerQuestion: 10.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 9,
    title: "Intermediate Multiplication & Division",
    tier: "Intermediate",
    description:
      "Heavy 3×2 and 4×2 multiplication combined with 4÷2 and 5÷2 exact division.",
    focusSkills: [
      "2-digit divisor estimation",
      "5-rod to 6-rod tracking",
      "Cross-operation agility",
    ],
    operations: ["mult-3x2", "mult-4x2", "div-4x2", "div-5x2", "add-4d-5r"],
    targetSecPerQuestion: 10.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 10,
    title: "4-Digit & 5-Digit Power Add/Sub",
    tier: "Intermediate",
    description:
      "5-digit multi-row addition/subtraction alongside 4-digit 6-row chains and rapid visualization.",
    focusSkills: [
      "Ten-thousands rod anchoring",
      "5-digit carry cascades",
      "Mental Anzan 3D chains",
    ],
    operations: ["add-4d-5r", "add-5d", "mult-4x2", "div-5x2", "visualization"],
    targetSecPerQuestion: 11.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 11,
    title: "Intermediate Grand Mixed",
    tier: "Intermediate",
    description:
      "Full intermediate exam mix: 2D 10-row sprints, 4D/5D chains, 4×2 mult, and 5÷2 division.",
    focusSkills: [
      "Exam stamina",
      "4×2 & 5÷2 consistency",
      "Mode switching",
    ],
    operations: ["add-2d-9r", "add-5d", "mult-4x2", "div-5x2", "visualization"],
    targetSecPerQuestion: 11.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 12,
    title: "Speed & Division Mastery",
    tier: "Intermediate",
    description:
      "High-tempo 5÷2 division and 4×2 multiplication paired with rapid visualization chains.",
    focusSkills: [
      "Quotient revision speed",
      "Rapid multi-row retention",
      "Sub-target split times",
    ],
    operations: ["div-5x2", "mult-4x2", "add-4d-5r", "visualization"],
    targetSecPerQuestion: 10.5,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 13,
    title: "Decimals Precision",
    tier: "Advanced",
    description:
      "Decimal point alignment across 1- and 2-decimal-place multi-row addition, subtraction, and multiplication.",
    focusSkills: [
      "Fixed-unit rod anchoring",
      "Tenths & hundredths alignment",
      "Decimal shift control",
    ],
    operations: ["decimals", "add-4d-5r", "visualization"],
    targetSecPerQuestion: 9.5,
    allowDecimals: true,
    allowNegatives: false,
  },
  {
    level: 14,
    title: "Signed & Negative Arithmetic",
    tier: "Advanced",
    description:
      "Directed arithmetic where running totals and final answers cross below zero.",
    focusSkills: [
      "Complement inversion for negatives",
      "Sign flipping accuracy",
      "5-row signed chains",
    ],
    operations: ["negatives", "add-3d-5r", "visualization"],
    targetSecPerQuestion: 9.0,
    allowDecimals: false,
    allowNegatives: true,
  },
  {
    level: 15,
    title: "High-Speed Anzan Sprints",
    tier: "Advanced",
    description:
      "Fast mental visualization sprints (2D 10-row and 3D 6-row chains) with minimal hesitation.",
    focusSkills: [
      "Rapid mental bead flipping",
      "Fatigue resistance",
      "Late-session accuracy",
    ],
    operations: ["visualization", "flash-mental", "add-2d-9r"],
    targetSecPerQuestion: 9.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 16,
    title: "Decimal Mult & 4×2 Heavy",
    tier: "Advanced",
    description:
      "4×2 integer multiplication, decimal multiplication, and 5÷2 division.",
    focusSkills: [
      "Decimal × whole precision",
      "4×2 partial product stacking",
      "Large-rod bookkeeping",
    ],
    operations: ["decimals", "mult-4x2", "div-5x2", "add-5d"],
    targetSecPerQuestion: 10.5,
    allowDecimals: true,
    allowNegatives: false,
  },
  {
    level: 17,
    title: "5-Digit Add/Sub & 5÷2 Division",
    tier: "Master",
    description:
      "Ten-thousands rod 5-digit multi-row add/sub combined with 5-digit ÷ 2-digit exact division.",
    focusSkills: [
      "5-digit visual memory",
      "2-digit quotient trial revision",
      "Zero-error shifting",
    ],
    operations: ["add-5d", "div-5x2", "mult-4x2", "visualization"],
    targetSecPerQuestion: 11.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 18,
    title: "Mixed Masters (Decimals, Negatives, Mult)",
    tier: "Master",
    description:
      "Championship mix: signed chains, decimal ops, 4×2 multiplication, and 5÷2 division.",
    focusSkills: [
      "Instant mode switching",
      "Signed + decimal accuracy",
      "High-pressure pacing",
    ],
    operations: ["decimals", "negatives", "mult-4x2", "div-5x2", "visualization"],
    targetSecPerQuestion: 10.5,
    allowDecimals: true,
    allowNegatives: true,
  },
  {
    level: 19,
    title: "Grandmaster 3D & 4D Flash Chains",
    tier: "Master",
    description:
      "Rapid 3-digit and 4-digit Anzan flash visualization sprints mixed with 4×2 multiplication.",
    focusSkills: [
      "High-speed 3D/4D visualization",
      "Consistent split times",
      "Peak mental bandwidth",
    ],
    operations: ["flash-mental", "visualization", "add-4d-5r", "mult-4x2"],
    targetSecPerQuestion: 10.0,
    allowDecimals: false,
    allowNegatives: false,
  },
  {
    level: 20,
    title: "Champion Anzan (Level 20)",
    tier: "Master",
    description:
      "Elite championship mix: 5-digit chains, flash visualization, 4×2 mult, 5÷2 div, decimals, and signed chains.",
    focusSkills: [
      "Elite multi-rod memory",
      "Tournament speed & precision",
      "Zero-hesitation switching",
    ],
    operations: [
      "flash-mental",
      "visualization",
      "add-5d",
      "mult-4x2",
      "div-5x2",
      "decimals",
      "negatives",
    ],
    targetSecPerQuestion: 10.5,
    allowDecimals: true,
    allowNegatives: true,
  },
];

export function getLevelDefinition(level: number): LevelDefinition {
  const clamped = Math.max(1, Math.min(20, Math.round(level)));
  return LEVELS[clamped - 1];
}

function getFlashSpeedForLevel(level: number): number {
  if (level <= 4) return 1500;
  if (level === 5) return 1300;
  if (level === 6) return 1100;
  if (level <= 10) return 950;
  if (level <= 15) return 800;
  return 680;
}

export function getConceptsForLevel(level: number): ConceptDrill[] {
  const def = getLevelDefinition(level);
  const flashMs = getFlashSpeedForLevel(def.level);

  if (def.level <= 4) {
    return [
      {
        key: "mixed-exam",
        label: "Mixed / Level Practice",
        fullLabel: `Level ${def.level} - Mixed Practice`,
        category: "Exam / Mixed",
        description: def.description,
        operations: def.operations,
        targetSecPerQuestion: def.targetSecPerQuestion,
      },
      {
        key: "add-sub",
        label: "Add & Sub Focus",
        fullLabel: `Level ${def.level} - Add & Sub`,
        category: "Add/Sub",
        description: "Focused bead addition and subtraction drills for this level.",
        operations: def.operations.filter((o) => o !== "mult-2x1"),
        targetSecPerQuestion: def.targetSecPerQuestion,
      },
      {
        key: "visualization",
        label: "Visualization Mode",
        fullLabel: `Level ${def.level} - Visualization`,
        category: "Visualization",
        description:
          "Flash row-by-row mental abacus drill — visualize bead moves without physical beads.",
        operations: ["visualization"],
        targetSecPerQuestion: def.targetSecPerQuestion,
        isVisualization: true,
        flashMsPerRow: flashMs,
      },
    ];
  }

  if (def.level === 5) {
    return [
      {
        key: "mixed-exam",
        label: "Mixed / Exam Set (Midterm / Model / Final)",
        fullLabel: "Level 5 - Mixed / Exam Set",
        category: "Exam / Mixed",
        description:
          "Full Viswam Edutech Level-5 Seniors simulation mixing 2D (5 & 7 rows), 3D/4D 5 rows, 2×2 / 3×1 / 4×1 multiplication, 2÷1 / 3÷1 / 4÷1 division, and visualization.",
        operations: def.operations,
        targetSecPerQuestion: 9.0,
      },
      {
        key: "2d-5r",
        label: "2-Digit 5 Rows",
        fullLabel: "Level 5 - 2-Digit 5 Rows",
        category: "Add/Sub",
        description: "Period 1: Mastering 2-digit addition & subtraction across 5 rows.",
        operations: ["add-2d-5r"],
        targetSecPerQuestion: 7.0,
      },
      {
        key: "2d-7r",
        label: "2-Digit 7 Rows",
        fullLabel: "Level 5 - 2-Digit 7 Rows",
        category: "Add/Sub",
        description: "Period 2: Mastering 2-digit addition & subtraction across 7 rows.",
        operations: ["add-2d-7r"],
        targetSecPerQuestion: 8.5,
      },
      {
        key: "3d-5r",
        label: "3-Digit 5 Rows",
        fullLabel: "Level 5 - 3-Digit 5 Rows",
        category: "Add/Sub",
        description: "Periods 9 & 18: Mastering 3-digit addition & subtraction across 5 rows.",
        operations: ["add-3d-5r"],
        targetSecPerQuestion: 9.5,
      },
      {
        key: "4d-5r",
        label: "4-Digit 5 Rows",
        fullLabel: "Level 5 - 4-Digit 5 Rows",
        category: "Add/Sub",
        description: "Periods 12 & 19: Mastering 4-digit addition & subtraction across 5 rows.",
        operations: ["add-4d-5r"],
        targetSecPerQuestion: 11.5,
      },
      {
        key: "mult-2x2",
        label: "2×2 Multiplication",
        fullLabel: "Level 5 - 2x2 Multiplication",
        category: "Multiplication",
        description: "Period 4: Multiplications of 2-digit with 2-digit.",
        operations: ["mult-2x2"],
        targetSecPerQuestion: 9.5,
      },
      {
        key: "mult-3x1",
        label: "3×1 Multiplication",
        fullLabel: "Level 5 - 3x1 Multiplication",
        category: "Multiplication",
        description: "Period 8: Multiplications of 3-digit with 1-digit.",
        operations: ["mult-3x1"],
        targetSecPerQuestion: 7.5,
      },
      {
        key: "mult-4x1",
        label: "4×1 Multiplication",
        fullLabel: "Level 5 - 4x1 Multiplication",
        category: "Multiplication",
        description: "Period 17: Multiplications of 4-digit with 1-digit.",
        operations: ["mult-4x1"],
        targetSecPerQuestion: 9.0,
      },
      {
        key: "div-concept-2x1",
        label: "Division Concept & 2÷1",
        fullLabel: "Level 5 - Division Concept & 2÷1",
        category: "Division",
        description: "Periods 6 & 7: Division concept and 2-digit ÷ 1-digit exact division.",
        operations: ["div-concept", "div-2x1"],
        targetSecPerQuestion: 7.0,
      },
      {
        key: "div-3x1",
        label: "3÷1 Division",
        fullLabel: "Level 5 - 3÷1 Division",
        category: "Division",
        description: "Period 11: Divisions of 3-digit by 1-digit.",
        operations: ["div-3x1"],
        targetSecPerQuestion: 8.5,
      },
      {
        key: "div-4x1",
        label: "4÷1 Division",
        fullLabel: "Level 5 - 4÷1 Division",
        category: "Division",
        description: "Period 15: Divisions of 4-digit by 1-digit.",
        operations: ["div-4x1"],
        targetSecPerQuestion: 10.0,
      },
      {
        key: "visualization",
        label: "Visualization Mode",
        fullLabel: "Level 5 - Visualization",
        category: "Visualization",
        description:
          "Periods 3, 5, 10, 13, 16 & 20: Sequential mental flash visualization without physical bead movement.",
        operations: ["visualization"],
        targetSecPerQuestion: 8.0,
        isVisualization: true,
        flashMsPerRow: flashMs,
      },
    ];
  }

  if (def.level === 6) {
    return [
      {
        key: "mixed-exam",
        label: "Level 6 Exam Simulation",
        fullLabel: "Level 6 - Mixed / Exam Set",
        category: "Exam / Mixed",
        description:
          "Post-Level 5 progression mixing 2D 8–10 rows, 3D/4D 6 rows, 3×2 & 4×2 mult, 4÷2 division, and fast visualization.",
        operations: def.operations,
        targetSecPerQuestion: 10.5,
      },
      {
        key: "2d-9r",
        label: "2-Digit 8–10 Rows",
        fullLabel: "Level 6 - 2-Digit 8-10 Rows",
        category: "Add/Sub",
        description: "Scales past Level 5's 7 rows into rapid 8–10 row 2-digit chains.",
        operations: ["add-2d-9r"],
        targetSecPerQuestion: 9.5,
      },
      {
        key: "3d-6r",
        label: "3-Digit 6–7 Rows",
        fullLabel: "Level 6 - 3-Digit 6-7 Rows",
        category: "Add/Sub",
        description: "Extended 6–7 row 3-digit additions & subtractions.",
        operations: ["add-3d-5r"],
        targetSecPerQuestion: 11.0,
      },
      {
        key: "4d-6r",
        label: "4-Digit 6 Rows",
        fullLabel: "Level 6 - 4-Digit 6 Rows",
        category: "Add/Sub",
        description: "Extended 6-row 4-digit additions & subtractions.",
        operations: ["add-4d-5r"],
        targetSecPerQuestion: 12.5,
      },
      {
        key: "mult-3x2",
        label: "3×2 Multiplication",
        fullLabel: "Level 6 - 3x2 Multiplication",
        category: "Multiplication",
        description: "Steps up from Level 5's 2×2 & 3×1 into 3-digit × 2-digit.",
        operations: ["mult-3x2"],
        targetSecPerQuestion: 11.0,
      },
      {
        key: "mult-4x2",
        label: "4×2 Multiplication",
        fullLabel: "Level 6 - 4x2 Multiplication",
        category: "Multiplication",
        description: "Challenge 4-digit × 2-digit partial product stacking.",
        operations: ["mult-4x2"],
        targetSecPerQuestion: 12.5,
      },
      {
        key: "div-4x2",
        label: "4÷2 Division",
        fullLabel: "Level 6 - 4÷2 Division",
        category: "Division",
        description: "Steps up from 1-digit divisors to 4-digit ÷ 2-digit division.",
        operations: ["div-4x2"],
        targetSecPerQuestion: 11.5,
      },
      {
        key: "visualization",
        label: "Fast Visualization Mode",
        fullLabel: "Level 6 - Visualization",
        category: "Visualization",
        description:
          "Faster mental flash cadence (1.1s/row) across 2-digit & 3-digit visualization drills.",
        operations: ["visualization"],
        targetSecPerQuestion: 8.5,
        isVisualization: true,
        flashMsPerRow: flashMs,
      },
    ];
  }

  // Levels 7–20: structured concept drills derived cleanly from each level's operations
  const drills: ConceptDrill[] = [
    {
      key: "mixed-exam",
      label: `Level ${def.level} Exam Simulation`,
      fullLabel: `Level ${def.level} - Mixed / Exam Set`,
      category: "Exam / Mixed",
      description: def.description,
      operations: def.operations,
      targetSecPerQuestion: def.targetSecPerQuestion,
    },
  ];

  const addOps = def.operations.filter((op) =>
    ["add-2d-9r", "add-3d-5r", "add-4d-5r", "add-5d"].includes(op)
  );
  if (addOps.length > 0) {
    drills.push({
      key: "multi-row-add",
      label: addOps.includes("add-5d")
        ? "4D & 5D Multi-Row"
        : "Multi-Row Add/Sub",
      fullLabel: `Level ${def.level} - Multi-Row Add/Sub`,
      category: "Add/Sub",
      description: "Focused multi-row addition and subtraction speed drills.",
      operations: addOps,
      targetSecPerQuestion: def.targetSecPerQuestion,
    });
  }

  const multOps = def.operations.filter((op) => op.startsWith("mult-"));
  if (multOps.length > 0) {
    drills.push({
      key: "multiplication",
      label: multOps.map((m) => m.replace("mult-", "")).join(" & ") + " Mult",
      fullLabel: `Level ${def.level} - Multiplication`,
      category: "Multiplication",
      description: "High-speed multi-digit multiplication rod drills.",
      operations: multOps,
      targetSecPerQuestion: def.targetSecPerQuestion + 0.5,
    });
  }

  const divOps = def.operations.filter((op) => op.startsWith("div-"));
  if (divOps.length > 0) {
    drills.push({
      key: "division",
      label: divOps.map((d) => d.replace("div-", "").replace("x", "÷")).join(" & ") + " Div",
      fullLabel: `Level ${def.level} - Division`,
      category: "Division",
      description: "Exact multi-digit division quotient estimation drills.",
      operations: divOps,
      targetSecPerQuestion: def.targetSecPerQuestion + 0.5,
    });
  }

  const specialOps = def.operations.filter(
    (op) => op === "decimals" || op === "negatives"
  );
  if (specialOps.length > 0) {
    drills.push({
      key: "decimals-negatives",
      label: specialOps
        .map((s) => (s === "decimals" ? "Decimals" : "Negatives"))
        .join(" & "),
      fullLabel: `Level ${def.level} - ${specialOps
        .map((s) => (s === "decimals" ? "Decimals" : "Negatives"))
        .join(" & ")}`,
      category: "Add/Sub",
      description: "Precision drills with decimal points and/or signed negative crossings.",
      operations: specialOps,
      targetSecPerQuestion: def.targetSecPerQuestion,
    });
  }

  drills.push({
    key: "visualization",
    label: "Visualization Mode (Anzan)",
    fullLabel: `Level ${def.level} - Visualization`,
    category: "Visualization",
    description: `Mental flash visualization at ${(flashMs / 1000).toFixed(2)}s per row.`,
    operations: ["visualization"],
    targetSecPerQuestion: Math.max(6.5, def.targetSecPerQuestion - 1.5),
    isVisualization: true,
    flashMsPerRow: flashMs,
  });

  return drills;
}

export function getConceptDrill(level: number, conceptKey?: string): ConceptDrill {
  const drills = getConceptsForLevel(level);
  if (!conceptKey) return drills[0];
  return drills.find((d) => d.key === conceptKey) || drills[0];
}

/**
 * Adapts the recommended countdown duration cleanly to level, concept, and question count (10 to 100).
 */
export function getRecommendedCountdownSec(
  level: number,
  questionCount: QuestionCountOption,
  conceptKey?: string
): number {
  const concept = getConceptDrill(level, conceptKey);
  const staminaFactor = questionCount >= 70 ? 1.05 : questionCount <= 20 ? 1.0 : 1.02;
  const raw = Math.round(
    concept.targetSecPerQuestion * questionCount * staminaFactor
  );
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
    const fix =
      Math.abs(total) +
      randInt(minVal, Math.max(minVal, Math.floor(maxVal / 2)));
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
  const minScaled = factor;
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

function makeExactDivisionQuestion(options: {
  id: string;
  index: number;
  op: OperationTag;
  minDividend: number;
  maxDividend: number;
  minDivisor: number;
  maxDivisor: number;
  abacusHint: string;
  targetSec: number;
}): QuestionItem {
  const divisor = randInt(options.minDivisor, options.maxDivisor);
  const minQ = Math.max(2, Math.ceil(options.minDividend / divisor));
  const maxQ = Math.max(minQ + 1, Math.floor(options.maxDividend / divisor));
  const quotient = randInt(minQ, maxQ);
  const dividend = divisor * quotient;
  const expr = `${dividend} ÷ ${divisor}`;
  return {
    id: options.id,
    index: options.index,
    prompt: expr,
    rows: [expr],
    layout: "inline",
    operationType: options.op,
    correctAnswer: quotient,
    abacusHint: options.abacusHint,
    targetSec: options.targetSec,
  };
}

function makeQuestionForOperation(
  level: number,
  op: OperationTag,
  index: number,
  targetSec: number,
  flashMsPerRow: number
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
      const { rows, answer } = buildIntegerChain({
        rowsCount: randInt(3, 4),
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

    case "add-2d-5r": {
      const { rows, answer } = buildIntegerChain({
        rowsCount: 5,
        minVal: 11,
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
        abacusHint: "2-Digit 5-Row drill: work tens then units cleanly across all 5 rows.",
        targetSec,
      };
    }

    case "add-2d-7r": {
      const { rows, answer } = buildIntegerChain({
        rowsCount: 7,
        minVal: 11,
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
        abacusHint: "2-Digit 7-Row drill: hold steady rhythm through rows 5–7 without pausing.",
        targetSec,
      };
    }

    case "add-2d-9r":
    case "speed-chain": {
      const rowsCount = level >= 8 ? 10 : randInt(8, 10);
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal: 11,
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
        abacusHint: `${rowsCount}-Row 2-digit speed chain: keep consistent mental bead snapshots.`,
        targetSec,
      };
    }

    case "add-3d-5r": {
      const rowsCount = level === 5 ? 5 : level === 6 ? randInt(6, 7) : randInt(5, 7);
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
        abacusHint: `${rowsCount}-Row 3-digit mastery: work hundreds → tens → units left to right.`,
        targetSec,
      };
    }

    case "add-4d-5r": {
      const rowsCount = level === 5 ? 5 : level >= 6 ? 6 : 5;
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
        abacusHint: `${rowsCount}-Row 4-digit mastery: anchor thousands rod clearly before carries.`,
        targetSec,
      };
    }

    case "add-5d": {
      const rowsCount = level >= 18 ? 4 : 3;
      const { rows, answer } = buildIntegerChain({
        rowsCount,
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
        abacusHint: "Chunk ten-thousands + thousands cleanly while visualizing rods.",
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
      const b = randInt(2, 9);
      const expr = `${a} × ${b}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: a * b,
        abacusHint: "3×1 Mult: start at 4th rod (3+1 digits) and accumulate left to right.",
        targetSec,
      };
    }

    case "mult-4x1": {
      const a = randInt(1015, 9876);
      const b = randInt(2, 9);
      const expr = `${a} × ${b}`;
      return {
        id,
        index,
        prompt: expr,
        rows: [expr],
        layout: "inline",
        operationType: op,
        correctAnswer: a * b,
        abacusHint: "4×1 Mult: start at 5th rod (4+1 digits) and shift right one rod per digit.",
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
        abacusHint: "2×2 Mult: anchor 4 rods; multiply tens×tens, cross-add, then units×units.",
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
        abacusHint: "3×2 Mult: anchor 5 rods; clear each partial product cleanly.",
        targetSec,
      };
    }

    case "mult-4x2": {
      const a = randInt(1025, 9485);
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
        abacusHint: "4×2 Mult: anchor 6 rods; track zero placeholders carefully.",
        targetSec,
      };
    }

    case "div-concept":
      return makeExactDivisionQuestion({
        id,
        index,
        op,
        minDividend: 12,
        maxDividend: 81,
        minDivisor: 2,
        maxDivisor: 9,
        abacusHint: "Division concept: compare leading digit with divisor, set quotient left, subtract product.",
        targetSec,
      });

    case "div-2x1":
      return makeExactDivisionQuestion({
        id,
        index,
        op,
        minDividend: 18,
        maxDividend: 98,
        minDivisor: 2,
        maxDivisor: 9,
        abacusHint: "2÷1 Div: set quotient left of dividend; subtract divisor × quotient cleanly.",
        targetSec,
      });

    case "div-3x1":
      return makeExactDivisionQuestion({
        id,
        index,
        op,
        minDividend: 108,
        maxDividend: 992,
        minDivisor: 2,
        maxDivisor: 9,
        abacusHint: "3÷1 Div: work hundreds/tens prefix first, subtract product, bring down remainder.",
        targetSec,
      });

    case "div-4x1":
      return makeExactDivisionQuestion({
        id,
        index,
        op,
        minDividend: 1008,
        maxDividend: 9981,
        minDivisor: 2,
        maxDivisor: 9,
        abacusHint: "4÷1 Div: work left to right across 4 rods; watch zero placeholders in quotient.",
        targetSec,
      });

    case "div-4x2":
      return makeExactDivisionQuestion({
        id,
        index,
        op,
        minDividend: 1050,
        maxDividend: 9850,
        minDivisor: 11,
        maxDivisor: 49,
        abacusHint: "4÷2 Div: estimate trial quotient from leading digits and revise if needed.",
        targetSec,
      });

    case "div-5x2":
      return makeExactDivisionQuestion({
        id,
        index,
        op,
        minDividend: 10500,
        maxDividend: 95000,
        minDivisor: 12,
        maxDivisor: 79,
        abacusHint: "5÷2 Div: maintain 2-digit divisor anchor and verify remainder < divisor.",
        targetSec,
      });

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
        rowsCount: randInt(4, 5),
        minVal: level >= 18 ? 18 : 8,
        maxVal: level >= 18 ? 140 : 65,
        allowNegativeRunning: true,
        allowNegativeFinal: true,
      });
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

    case "visualization":
    case "flash-mental":
    default: {
      // Scale visualization digit/row complexity smoothly across levels 1-20
      const rowsCount =
        level <= 3 ? 3 : level === 4 ? 4 : level === 5 ? 5 : level <= 10 ? 6 : 7;
      const is3Digit = level >= 7 && (level >= 15 || index % 2 === 1);
      const minVal = level <= 3 ? 1 : is3Digit ? 105 : 12;
      const maxVal = level <= 3 ? 9 : is3Digit ? 950 : 96;
      const { rows, answer } = buildIntegerChain({
        rowsCount,
        minVal,
        maxVal,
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
        abacusHint:
          "Visualization Mode: picture each bead change mentally without touching physical beads.",
        targetSec,
        isVisualization: op === "visualization" || op === "flash-mental",
        flashMsPerRow,
      };
    }
  }
}

export function generateQuestions(
  level: number,
  count: QuestionCountOption,
  conceptKey?: string
): QuestionItem[] {
  const def = getLevelDefinition(level);
  const concept = getConceptDrill(def.level, conceptKey);
  const flashMs = concept.flashMsPerRow ?? getFlashSpeedForLevel(def.level);
  const questions: QuestionItem[] = [];

  for (let i = 0; i < count; i++) {
    const op = concept.operations[i % concept.operations.length];
    const q = makeQuestionForOperation(
      def.level,
      op,
      i,
      concept.targetSecPerQuestion,
      flashMs
    );
    // Preserve explicit visualization flag if user chose Visualization Mode
    if (concept.isVisualization) {
      q.isVisualization = true;
      q.flashMsPerRow = flashMs;
    }
    questions.push(q);
  }

  for (let i = questions.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    const tmp = questions[i];
    questions[i] = questions[j];
    questions[j] = tmp;
  }

  return questions.map((q, idx) => ({ ...q, index: idx }));
}
