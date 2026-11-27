"use client";

import React from "react";
import { Award, Clock, Play, Sparkles, Timer } from "lucide-react";
import { LEVELS, getLevelDefinition, getRecommendedCountdownSec } from "@/lib/levels";
import {
  ALLOWED_QUESTION_COUNTS,
  type ProfilePublic,
  type QuestionCountOption,
  type TimerMode,
} from "@/types/abacus";

interface PracticeConfigProps {
  profile: ProfilePublic;
  selectedLevel: number;
  questionCount: QuestionCountOption;
  timerMode: TimerMode;
  customCountdownSec: number | null;
  onSelectLevel: (level: number) => void;
  onSelectQuestionCount: (count: QuestionCountOption) => void;
  onSelectTimerMode: (mode: TimerMode) => void;
  onChangeCustomCountdownSec: (sec: number | null) => void;
  onStartTest: () => void;
}

function formatDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs}s`;
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}

const TIER_COLORS: Record<string, string> = {
  Foundation: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Elementary: "bg-sky-50 text-sky-700 border-sky-200",
  Intermediate: "bg-amber-50 text-amber-800 border-amber-200",
  Advanced: "bg-orange-50 text-orange-800 border-orange-200",
  Master: "bg-purple-50 text-purple-800 border-purple-200",
};

export default function PracticeConfig({
  profile,
  selectedLevel,
  questionCount,
  timerMode,
  customCountdownSec,
  onSelectLevel,
  onSelectQuestionCount,
  onSelectTimerMode,
  onChangeCustomCountdownSec,
  onStartTest,
}: PracticeConfigProps) {
  const levelDef = getLevelDefinition(selectedLevel);
  const recommendedSec = getRecommendedCountdownSec(selectedLevel, questionCount);
  const effectiveCountdownSec = customCountdownSec ?? recommendedSec;
  const levelBest = profile.bestScores[String(selectedLevel)];

  return (
    <div className="space-y-6">
      {/* Level 1-20 Picker */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-stone-900 sm:text-lg">
              1. Select Level (1 to 20)
            </h2>
            <p className="text-xs text-stone-500 sm:text-sm">
              Your current progression level is{" "}
              <span className="font-semibold text-amber-700">
                Level {profile.currentLevel}
              </span>
              . You can practice any level freely.
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              TIER_COLORS[levelDef.tier] || "bg-stone-100 text-stone-700"
            }`}
          >
            {levelDef.tier} Tier
          </span>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-10">
          {LEVELS.map((lvl) => {
            const isSelected = lvl.level === selectedLevel;
            const isCurrent = lvl.level === profile.currentLevel;
            const best = profile.bestScores[String(lvl.level)];
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  onSelectLevel(lvl.level);
                  onChangeCustomCountdownSec(null);
                }}
                className={`relative flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition ${
                  isSelected
                    ? "border-amber-600 bg-amber-600 text-white shadow-sm"
                    : "border-stone-200 bg-stone-50/70 text-stone-800 hover:border-amber-300 hover:bg-amber-50/50"
                }`}
              >
                {isCurrent && (
                  <span
                    className={`absolute -top-1.5 right-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      isSelected
                        ? "bg-stone-900 text-amber-300"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Curr
                  </span>
                )}
                <span className="font-mono text-sm font-bold">L{lvl.level}</span>
                <span
                  className={`mt-0.5 text-[10px] font-medium ${
                    isSelected ? "text-amber-100" : "text-stone-500"
                  }`}
                >
                  {best ? `${Math.round(best.bestAccuracy)}%` : lvl.tier.slice(0, 4)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Level Details Card */}
        <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-700">
                  LEVEL {levelDef.level}
                </span>
                <h3 className="text-sm font-bold text-stone-900 sm:text-base">
                  {levelDef.title}
                </h3>
              </div>
              <p className="mt-1 text-xs text-stone-600 sm:text-sm">
                {levelDef.description}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {levelDef.focusSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 gap-3 text-right">
              <div className="rounded-lg border border-stone-200 bg-white px-3 py-2">
                <div className="text-[10px] font-semibold uppercase text-stone-400">
                  Target Pace
                </div>
                <div className="font-mono text-sm font-bold text-stone-900">
                  {levelDef.targetSecPerQuestion.toFixed(1)}s / Q
                </div>
              </div>
              {levelBest && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2">
                  <div className="flex items-center justify-end gap-1 text-[10px] font-semibold uppercase text-emerald-700">
                    <Award className="h-3 w-3" /> Best
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-900">
                    {levelBest.bestAccuracy.toFixed(0)}% ·{" "}
                    {levelBest.fastestAvgSec.toFixed(1)}s
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Question Limit (10-100) + Timer Configuration */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Strict Question Count */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">
            2. Question Limit (10 – 100)
          </h2>
          <p className="mt-0.5 text-xs text-stone-500 sm:text-sm">
            Strict session length. Grading triggers automatically at the final question.
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {ALLOWED_QUESTION_COUNTS.map((cnt) => {
              const active = cnt === questionCount;
              return (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    onSelectQuestionCount(cnt);
                    onChangeCustomCountdownSec(null);
                  }}
                  className={`rounded-xl border py-2.5 font-mono text-sm font-bold transition ${
                    active
                      ? "border-stone-900 bg-stone-900 text-white shadow-sm"
                      : "border-stone-200 bg-stone-50 text-stone-800 hover:border-stone-400"
                  }`}
                >
                  {cnt}Q
                </button>
              );
            })}
          </div>
        </section>

        {/* Timer & Pacing */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">
            3. Timer & Pace Mode
          </h2>
          <p className="mt-0.5 text-xs text-stone-500 sm:text-sm">
            Timer adapts automatically to Level {selectedLevel} × {questionCount} questions.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectTimerMode("countdown")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                timerMode === "countdown"
                  ? "border-amber-600 bg-amber-50 text-amber-900"
                  : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
              }`}
            >
              <Timer className="h-4 w-4" />
              Countdown
            </button>
            <button
              type="button"
              onClick={() => onSelectTimerMode("stopwatch")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                timerMode === "stopwatch"
                  ? "border-amber-600 bg-amber-50 text-amber-900"
                  : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
              }`}
            >
              <Clock className="h-4 w-4" />
              Stopwatch
            </button>
          </div>

          {timerMode === "countdown" ? (
            <div className="mt-4 space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-700">
                  Session Time Limit:
                </span>
                <span className="font-mono text-sm font-bold text-amber-700">
                  {formatDuration(effectiveCountdownSec)} (
                  {(effectiveCountdownSec / questionCount).toFixed(1)}s/Q)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    label: "Sprint (0.75×)",
                    sec: Math.max(
                      20,
                      Math.round((recommendedSec * 0.75) / 5) * 5
                    ),
                  },
                  {
                    label: "Standard (1×)",
                    sec: recommendedSec,
                  },
                  {
                    label: "Relaxed (1.35×)",
                    sec: Math.round((recommendedSec * 1.35) / 5) * 5,
                  },
                ].map((preset) => {
                  const isPresetActive = effectiveCountdownSec === preset.sec;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChangeCustomCountdownSec(preset.sec)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        isPresetActive
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-stone-200 bg-white text-stone-700 hover:border-amber-400"
                      }`}
                    >
                      {preset.label}: {formatDuration(preset.sec)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-600">
              Stopwatch counts upward without auto-stopping while showing live pace
              comparison against the{" "}
              <span className="font-mono font-semibold text-stone-900">
                {levelDef.targetSecPerQuestion.toFixed(1)}s/Q
              </span>{" "}
              target ({formatDuration(recommendedSec)} total benchmark).
            </div>
          )}
        </section>
      </div>

      {/* Launch Bar */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5 sm:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-stone-900">
              Ready: Level {selectedLevel} · {questionCount} Questions ·{" "}
              {timerMode === "countdown"
                ? `${formatDuration(effectiveCountdownSec)} Countdown`
                : "Stopwatch"}
            </div>
            <div className="text-xs text-stone-600">
              Press <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] shadow-sm">Enter</kbd> after each answer for rapid-fire flow.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartTest}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 sm:w-auto"
        >
          <Play className="h-4 w-4 fill-current" />
          Start Speed Test
        </button>
      </div>
    </div>
  );
}
