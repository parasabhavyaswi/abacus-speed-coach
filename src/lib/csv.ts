import type { TestSessionRecord } from "@/types/abacus";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const SCORE_SHEET_HEADERS = [
  "Date/Time",
  "Profile Name",
  "Level",
  "Concept / Topic",
  "Question Count",
  "Timer Mode",
  "Score",
  "Correct",
  "Incorrect",
  "Unanswered",
  "Accuracy %",
  "Total Time (s)",
  "Avg Sec/Question",
  "Target Sec/Question",
  "Weak Areas",
  "AI Improvement Notes",
] as const;

export function formatSessionDate(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function buildSessionsCsv(sessions: TestSessionRecord[]): string {
  const lines: string[] = [];
  lines.push(SCORE_SHEET_HEADERS.map((h) => escapeCsvCell(h)).join(","));

  for (const s of sessions) {
    const row = [
      formatSessionDate(s.createdAt),
      s.profileName,
      `Level ${s.level}`,
      s.conceptLabel || `Level ${s.level} - Mixed / Exam Set`,
      s.questionCount,
      s.timerMode === "countdown" ? "Countdown" : "Stopwatch",
      `${s.score}/${s.questionCount}`,
      s.correctCount,
      s.incorrectCount,
      s.unansweredCount,
      `${s.accuracyPct.toFixed(1)}%`,
      s.totalTimeSec.toFixed(1),
      s.avgSecPerQuestion.toFixed(2),
      s.targetSecPerQuestion.toFixed(2),
      s.weakAreas || "None flagged",
      s.aiNotes || "Pending analysis",
    ];
    lines.push(row.map((cell) => escapeCsvCell(cell)).join(","));
  }

  // UTF-8 BOM ensures Excel opens unicode & symbols cleanly
  return `\uFEFF${lines.join("\r\n")}`;
}
