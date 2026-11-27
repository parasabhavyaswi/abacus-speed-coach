export const ALLOWED_QUESTION_COUNTS = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100,
] as const;

export type QuestionCountOption = (typeof ALLOWED_QUESTION_COUNTS)[number];
export type TimerMode = "countdown" | "stopwatch";

export type LevelTier =
  | "Foundation"
  | "Elementary"
  | "Intermediate"
  | "Advanced"
  | "Master";

export type OperationTag =
  | "direct-add-sub"
  | "small-friends"
  | "big-friends"
  | "carry-borrow-2d"
  | "add-2d-5r"
  | "add-2d-7r"
  | "add-2d-9r"
  | "add-3d-5r"
  | "add-4d-5r"
  | "add-5d"
  | "mult-2x1"
  | "mult-3x1"
  | "mult-4x1"
  | "mult-2x2"
  | "mult-3x2"
  | "mult-4x2"
  | "div-concept"
  | "div-2x1"
  | "div-3x1"
  | "div-4x1"
  | "div-4x2"
  | "div-5x2"
  | "visualization"
  | "decimals"
  | "negatives"
  | "speed-chain"
  | "flash-mental";

export type ConceptCategory =
  | "Exam / Mixed"
  | "Add/Sub"
  | "Multiplication"
  | "Division"
  | "Visualization";

export interface ConceptDrill {
  key: string;
  label: string;
  fullLabel: string;
  category: ConceptCategory;
  description: string;
  operations: OperationTag[];
  targetSecPerQuestion: number;
  isVisualization?: boolean;
  flashMsPerRow?: number;
}

export interface LevelDefinition {
  level: number;
  title: string;
  tier: LevelTier;
  description: string;
  focusSkills: string[];
  operations: OperationTag[];
  targetSecPerQuestion: number;
  allowDecimals: boolean;
  allowNegatives: boolean;
  syllabusNote?: string;
}

export interface QuestionItem {
  id: string;
  index: number;
  prompt: string;
  /** Vertical/chain display tokens e.g. ["45", "+ 28", "- 19"] or ["34 × 7"] */
  rows: string[];
  layout: "vertical" | "inline";
  operationType: OperationTag;
  correctAnswer: number;
  abacusHint: string;
  targetSec: number;
  isVisualization?: boolean;
  flashMsPerRow?: number;
}

export interface QuestionAttempt {
  questionId: string;
  index: number;
  prompt: string;
  operationType: OperationTag;
  correctAnswer: number;
  userAnswer: number | null;
  isCorrect: boolean;
  isUnanswered: boolean;
  timeSpentSec: number;
  targetSec: number;
}

export interface BestLevelScore {
  bestAccuracy: number;
  bestScore: number;
  fastestAvgSec: number;
  attempts: number;
  lastPlayedAt: string;
}

export interface ProfilePublic {
  id: string;
  name: string;
  currentLevel: number;
  bestScores: Record<string, BestLevelScore>;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileRecord extends ProfilePublic {
  nameNormalized: string;
  pinHash: string;
}

export interface GeminiCoachAnalysis {
  source: "gemini" | "fallback";
  model: string;
  whereSlow: string;
  whereToImprove: string;
  actionableSteps: string[];
  recommendation: "level_up" | "repeat_level" | "step_back";
  recommendedLevel: number;
  recommendedQuestionCount: QuestionCountOption;
  weakAreasTag: string;
  summaryNote: string;
  generatedAt: string;
  fallbackReason?: string;
}

export interface TestSessionRecord {
  id: string;
  profileId: string;
  profileName: string;
  level: number;
  conceptKey: string;
  conceptLabel: string;
  questionCount: QuestionCountOption;
  timerMode: TimerMode;
  countdownLimitSec: number | null;
  score: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPct: number;
  totalTimeSec: number;
  avgSecPerQuestion: number;
  targetSecPerQuestion: number;
  timedOut: boolean;
  weakAreas: string;
  aiNotes: string;
  aiAnalysis: GeminiCoachAnalysis | null;
  questionResults: QuestionAttempt[];
  createdAt: string;
}
