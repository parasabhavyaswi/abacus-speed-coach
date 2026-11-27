"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Sparkles,
  Table2,
  XCircle,
} from "lucide-react";
import { getOperationLabel } from "@/lib/levels";
import type {
  OperationTag,
  QuestionAttempt,
  QuestionCountOption,
  TestSessionRecord,
} from "@/types/abacus";

interface SessionSummaryProps {
  session: TestSessionRecord;
  coachLoading: boolean;
  coachError: string;
  onRetryPractice: (level: number, count: QuestionCountOption) => void;
  onOpenScoreSheet: () => void;
  onBackToSetup: () => void;
}

export default function SessionSummary({
  session,
  coachLoading,
  coachError,
  onRetryPractice,
  onOpenScoreSheet,
  onBackToSetup,
}: SessionSummaryProps) {
  const [showQuestions, setShowQuestions] = useState(false);
  const analysis = session.aiAnalysis;

  const paceRatio = session.avgSecPerQuestion / session.targetSecPerQuestion;
  const paceLabel =
    paceRatio <= 0.95
      ? "Fast Pace"
      : paceRatio <= 1.15
      ? "On Target"
      : "Needs Speed";

  const topicStats = useMemo(() => {
    const map = new Map<OperationTag, QuestionAttempt[]>();
    for (const q of session.questionResults) {
      const list = map.get(q.operationType) || [];
      list.push(q);
      map.set(q.operationType, list);
    }
    return Array.from(map.entries()).map(([op, items]) => {
      const correct = items.filter((i) => i.isCorrect).length;
      const answered = items.filter((i) => !i.isUnanswered);
      const avgSec =
        answered.length > 0
          ? answered.reduce((s, i) => s + i.timeSpentSec, 0) / answered.length
          : 0;
      return {
        op,
        label: getOperationLabel(op),
        total: items.length,
        correct,
        accuracyPct: Math.round((correct / Math.max(1, items.length)) * 100),
        avgSec,
        targetSec: items[0]?.targetSec ?? session.targetSecPerQuestion,
      };
    });
  }, [session.questionResults, session.targetSecPerQuestion]);

  return (
    <div className="space-y-6">
      {/* Score Overview Header */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-900">
                {session.conceptLabel || `Level ${session.level}`}
              </span>
              <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
                {session.questionCount} Questions ·{" "}
                {session.timerMode === "countdown" ? "Countdown" : "Stopwatch"}
              </span>
              {session.timedOut && (
                <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                  Time Expired
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-stone-900">
              {session.profileName}&apos;s Session Result
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenScoreSheet}
              className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <Table2 className="h-4 w-4" />
              View Score Sheet
            </button>
            <button
              type="button"
              onClick={onBackToSetup}
              className="flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
            >
              <RefreshCw className="h-4 w-4" />
              New Test
            </button>
          </div>
        </div>

        {/* Stat Tiles */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-stone-500">
              Score
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-stone-900">
              {session.score}/{session.questionCount}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-stone-500">
              Accuracy
            </div>
            <div
              className={`mt-1 font-mono text-2xl font-bold ${
                session.accuracyPct >= 90
                  ? "text-emerald-700"
                  : session.accuracyPct >= 75
                  ? "text-amber-700"
                  : "text-rose-700"
              }`}
            >
              {session.accuracyPct.toFixed(1)}%
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-emerald-700">
              Correct
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-800">
              {session.correctCount}
            </div>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-rose-700">
              Incorrect / Skip
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-rose-800">
              {session.incorrectCount} / {session.unansweredCount}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-stone-500">
              Total Time
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-stone-900">
              {session.totalTimeSec.toFixed(1)}s
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-stone-500">
              <span>Avg / Q</span>
              <span className="text-amber-700">{paceLabel}</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-stone-900">
              {session.avgSecPerQuestion.toFixed(2)}s
            </div>
            <div className="text-[11px] text-stone-500">
              Target {session.targetSecPerQuestion.toFixed(1)}s
            </div>
          </div>
        </div>

        {/* Concept / Topic Breakdown */}
        {topicStats.length > 0 && (
          <div className="mt-5 border-t border-stone-100 pt-4">
            <div className="text-xs font-bold uppercase tracking-wide text-stone-500">
              Topic Speed & Accuracy Breakdown
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {topicStats.map((t) => (
                <div
                  key={t.op}
                  className="rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5"
                >
                  <div className="text-xs font-bold text-stone-800">{t.label}</div>
                  <div className="mt-1 flex items-center justify-between font-mono text-xs">
                    <span
                      className={`font-bold ${
                        t.accuracyPct >= 90
                          ? "text-emerald-700"
                          : t.accuracyPct >= 75
                          ? "text-amber-700"
                          : "text-rose-700"
                      }`}
                    >
                      {t.correct}/{t.total} ({t.accuracyPct}%)
                    </span>
                    <span
                      className={
                        t.avgSec > t.targetSec * 1.15
                          ? "font-bold text-amber-700"
                          : "text-stone-600"
                      }
                    >
                      {t.avgSec.toFixed(1)}s/Q
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Gemini AI Coach Card */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/60 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">
                AI Abacus Weakness & Speed Coach
              </h3>
              <p className="text-xs text-stone-500">
                Analyzes topic accuracy, row/digit timing, visualization pace, and readiness for Level {Math.min(20, session.level + 1)}.
              </p>
            </div>
          </div>

          {analysis && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                analysis.source === "gemini"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-stone-200 text-stone-700"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {analysis.source === "gemini"
                ? `Gemini (${analysis.model})`
                : "Offline Smart Coach Fallback"}
            </span>
          )}
        </div>

        {coachLoading ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-white/80 p-4 text-sm text-stone-600">
            <Clock className="h-4 w-4 animate-spin text-amber-600" />
            Evaluating speed patterns and bead errors with Gemini...
          </div>
        ) : coachError ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {coachError}
          </div>
        ) : analysis ? (
          <div className="mt-4 space-y-4">
            {analysis.fallbackReason && (
              <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-100/80 px-3 py-2 text-xs text-stone-600">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                {analysis.fallbackReason}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-amber-700">
                  1. Where You Were Slow
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {analysis.whereSlow}
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-rose-700">
                  2. Where To Improve & Level Readiness
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {analysis.whereToImprove}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-stone-700">
                3. Actionable Practice Steps
              </div>
              <ul className="mt-2 space-y-1.5">
                {analysis.actionableSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-stone-700"
                  >
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
                <div className="text-xs font-semibold text-stone-600">
                  Coach Recommendation:{" "}
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                    {analysis.recommendation === "level_up"
                      ? `Move Up → Level ${analysis.recommendedLevel}`
                      : analysis.recommendation === "step_back"
                      ? `Consolidate → Level ${analysis.recommendedLevel}`
                      : `Repeat Level ${analysis.recommendedLevel}`}{" "}
                    ({analysis.recommendedQuestionCount}Q)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onRetryPractice(
                      analysis.recommendedLevel,
                      analysis.recommendedQuestionCount
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                >
                  Apply Recommended Drill
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Per-Question Breakdown */}
      <div className="rounded-2xl border border-stone-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setShowQuestions((v) => !v)}
          className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-stone-800 hover:bg-stone-50"
        >
          <span>
            Per-Question Accuracy & Timing ({session.questionResults.length}{" "}
            items)
          </span>
          {showQuestions ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showQuestions && (
          <div className="overflow-x-auto border-t border-stone-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 font-semibold uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-2.5">#</th>
                  <th className="px-4 py-2.5">Problem</th>
                  <th className="px-4 py-2.5">Topic</th>
                  <th className="px-4 py-2.5">Your Ans</th>
                  <th className="px-4 py-2.5">Correct</th>
                  <th className="px-4 py-2.5">Time</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {session.questionResults.map((q) => (
                  <tr key={q.questionId} className="hover:bg-stone-50/70">
                    <td className="px-4 py-2 text-stone-500">{q.index + 1}</td>
                    <td className="px-4 py-2 font-semibold text-stone-900">
                      {q.prompt}
                    </td>
                    <td className="px-4 py-2 font-sans text-stone-600">
                      {getOperationLabel(q.operationType)}
                    </td>
                    <td className="px-4 py-2">
                      {q.isUnanswered ? "—" : q.userAnswer}
                    </td>
                    <td className="px-4 py-2 font-semibold text-stone-900">
                      {q.correctAnswer}
                    </td>
                    <td
                      className={`px-4 py-2 ${
                        q.timeSpentSec > q.targetSec * 1.25
                          ? "font-bold text-amber-700"
                          : "text-stone-600"
                      }`}
                    >
                      {q.timeSpentSec.toFixed(1)}s
                    </td>
                    <td className="px-4 py-2 font-sans">
                      {q.isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Correct
                        </span>
                      ) : q.isUnanswered ? (
                        <span className="text-stone-400">Unanswered</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                          <XCircle className="h-3.5 w-3.5" />
                          Wrong
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
