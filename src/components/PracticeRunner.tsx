"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Clock,
  Delete,
  Eye,
  Flag,
  HelpCircle,
  RotateCcw,
  Timer,
  X,
} from "lucide-react";
import { getLevelDefinition, getOperationLabel } from "@/lib/levels";
import type {
  QuestionAttempt,
  QuestionItem,
  TimerMode,
} from "@/types/abacus";

interface PracticeRunnerProps {
  profileName: string;
  level: number;
  conceptLabel: string;
  questions: QuestionItem[];
  timerMode: TimerMode;
  countdownLimitSec: number | null;
  onCancel: () => void;
  onComplete: (payload: {
    questionResults: QuestionAttempt[];
    totalTimeSec: number;
    timedOut: boolean;
  }) => void;
}

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function answersMatch(
  userVal: number,
  correctVal: number,
  allowDecimals: boolean
): boolean {
  if (!allowDecimals) {
    return userVal === correctVal;
  }
  return Math.abs(userVal - correctVal) < 0.005;
}

export default function PracticeRunner({
  profileName,
  level,
  conceptLabel,
  questions,
  timerMode,
  countdownLimitSec,
  onCancel,
  onComplete,
}: PracticeRunnerProps) {
  const levelDef = getLevelDefinition(level);
  const totalQuestions = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Visualization Flash Mode state (for Visualization / Mental Anzan questions)
  const [flashStep, setFlashStep] = useState<number>(0);
  const [flashDone, setFlashDone] = useState<boolean>(false);
  const [revealAllRows, setRevealAllRows] = useState<boolean>(false);
  const [flashTrigger, setFlashTrigger] = useState<number>(0);

  const sessionStartRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());
  const resultsRef = useRef<QuestionAttempt[]>([]);
  const finishedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentQuestion = questions[currentIndex];
  const isVisQuestion = Boolean(
    currentQuestion?.isVisualization && currentQuestion.layout === "vertical"
  );

  // Sequential flash timer for Visualization Mode
  useEffect(() => {
    if (!currentQuestion || !isVisQuestion) {
      setFlashDone(true);
      return;
    }

    setFlashStep(0);
    setFlashDone(false);
    setRevealAllRows(false);

    const msPerRow = currentQuestion.flashMsPerRow ?? 1200;
    const totalRows = currentQuestion.rows.length;

    const timer = setInterval(() => {
      setFlashStep((prev) => {
        if (prev + 1 >= totalRows) {
          clearInterval(timer);
          setFlashDone(true);
          return prev;
        }
        return prev + 1;
      });
    }, msPerRow);

    return () => clearInterval(timer);
  }, [currentIndex, currentQuestion, flashTrigger, isVisQuestion]);

  const finalizeSession = useCallback(
    (timedOut: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const totalTimeSec = Number(
        ((Date.now() - sessionStartRef.current) / 1000).toFixed(2)
      );

      const completed = [...resultsRef.current];
      for (let i = completed.length; i < totalQuestions; i++) {
        const q = questions[i];
        completed.push({
          questionId: q.id,
          index: q.index,
          prompt: q.prompt,
          operationType: q.operationType,
          correctAnswer: q.correctAnswer,
          userAnswer: null,
          isCorrect: false,
          isUnanswered: true,
          timeSpentSec: 0,
          targetSec: q.targetSec,
        });
      }

      onComplete({
        questionResults: completed,
        totalTimeSec:
          timedOut && countdownLimitSec ? countdownLimitSec : totalTimeSec,
        timedOut,
      });
    },
    [countdownLimitSec, onComplete, questions, totalQuestions]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const nowSec = (Date.now() - sessionStartRef.current) / 1000;
      setElapsedSec(nowSec);
      if (
        timerMode === "countdown" &&
        countdownLimitSec !== null &&
        nowSec >= countdownLimitSec
      ) {
        clearInterval(interval);
        finalizeSession(true);
      }
    }, 200);
    return () => clearInterval(interval);
  }, [countdownLimitSec, finalizeSession, timerMode]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex, flashDone]);

  const submitCurrentAnswer = useCallback(() => {
    if (finishedRef.current || !currentQuestion) return;

    const trimmed = answerInput.trim();
    const parsed =
      trimmed === "" || trimmed === "-" || trimmed === "."
        ? null
        : Number(trimmed);
    const validNumber = parsed !== null && !Number.isNaN(parsed) ? parsed : null;
    const isUnanswered = validNumber === null;
    const isCorrect =
      validNumber !== null &&
      answersMatch(
        validNumber,
        currentQuestion.correctAnswer,
        levelDef.allowDecimals
      );

    const timeSpentSec = Number(
      Math.max(0.1, (Date.now() - questionStartRef.current) / 1000).toFixed(2)
    );

    resultsRef.current.push({
      questionId: currentQuestion.id,
      index: currentQuestion.index,
      prompt: currentQuestion.prompt,
      operationType: currentQuestion.operationType,
      correctAnswer: currentQuestion.correctAnswer,
      userAnswer: validNumber,
      isCorrect,
      isUnanswered,
      timeSpentSec,
      targetSec: currentQuestion.targetSec,
    });

    setAnswerInput("");
    setShowHint(false);

    if (currentIndex + 1 >= totalQuestions) {
      finalizeSession(false);
    } else {
      questionStartRef.current = Date.now();
      setCurrentIndex((prev) => prev + 1);
    }
  }, [
    answerInput,
    currentIndex,
    currentQuestion,
    finalizeSession,
    levelDef.allowDecimals,
    totalQuestions,
  ]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      submitCurrentAnswer();
    }
  }

  function sanitizeAndSetInput(raw: string) {
    let cleaned = raw.replace(/[^0-9.-]/g, "");
    if (cleaned.indexOf("-") > 0) {
      cleaned = cleaned.replace(/-/g, "");
    }
    const dotParts = cleaned.split(".");
    if (dotParts.length > 2) {
      cleaned = `${dotParts[0]}.${dotParts.slice(1).join("")}`;
    }
    setAnswerInput(cleaned);
  }

  function pressKeypad(key: string) {
    if (key === "CLEAR") {
      setAnswerInput("");
    } else if (key === "BACK") {
      setAnswerInput((prev) => prev.slice(0, -1));
    } else if (key === "-") {
      setAnswerInput((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev}`));
    } else if (key === ".") {
      setAnswerInput((prev) =>
        prev.includes(".") ? prev : prev === "" ? "0." : `${prev}.`
      );
    } else {
      setAnswerInput((prev) => (prev.length >= 12 ? prev : `${prev}${key}`));
    }
    inputRef.current?.focus();
  }

  const remainingSec =
    timerMode === "countdown" && countdownLimitSec !== null
      ? Math.max(0, countdownLimitSec - elapsedSec)
      : null;

  const isLowTime = remainingSec !== null && remainingSec <= 15;
  const progressPct = ((currentIndex + 1) / totalQuestions) * 100;
  const questionElapsed = Math.max(
    0,
    (Date.now() - questionStartRef.current) / 1000
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Top Status Strip */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-stone-900 px-2.5 py-1 text-xs font-bold text-white">
              {profileName}
            </span>
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-900">
              {conceptLabel}
            </span>
            <span className="font-mono text-sm font-bold text-stone-700">
              Q {currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-base font-bold tabular-nums ${
                isLowTime
                  ? "animate-pulse border-rose-300 bg-rose-50 text-rose-700"
                  : "border-stone-200 bg-stone-50 text-stone-900"
              }`}
            >
              {timerMode === "countdown" ? (
                <>
                  <Timer className="h-4 w-4 text-amber-600" />
                  {formatClock(remainingSec ?? 0)}
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 text-amber-600" />
                  {formatClock(elapsedSec)}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => finalizeSession(false)}
              title="Finish and grade answered questions now"
              className="flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100"
            >
              <Flag className="h-3.5 w-3.5" />
              Finish
            </button>
            <button
              type="button"
              onClick={onCancel}
              title="Exit test without saving"
              className="rounded-xl border border-stone-200 p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-amber-600 transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500">
          <span className="font-semibold text-stone-600">
            Topic: {getOperationLabel(currentQuestion.operationType)}
          </span>
          <span className="font-mono tabular-nums">
            Q Pace: {questionElapsed.toFixed(1)}s / Target{" "}
            {currentQuestion.targetSec.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center">
          {isVisQuestion && !revealAllRows ? (
            <div className="w-full max-w-xs rounded-2xl border border-purple-200 bg-gradient-to-b from-purple-50 to-stone-50 px-6 py-6 text-center">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-purple-800">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> Visualization
                </span>
                <span className="font-mono">
                  {flashDone
                    ? "Enter Answer"
                    : `Row ${flashStep + 1} / ${currentQuestion.rows.length}`}
                </span>
              </div>

              <div className="my-5 flex min-h-[64px] items-center justify-center font-mono text-4xl font-bold text-stone-900 tabular-nums sm:text-5xl">
                {flashDone ? (
                  <span className="text-xl font-semibold text-purple-800">
                    = ? (Mental Total)
                  </span>
                ) : (
                  <span key={`${currentIndex}-${flashStep}`}>
                    {currentQuestion.rows[flashStep]}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFlashTrigger((n) => n + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-xs font-semibold text-purple-800 hover:bg-purple-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Replay Flash
                </button>
                <button
                  type="button"
                  onClick={() => setRevealAllRows(true)}
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                >
                  Show All Rows
                </button>
              </div>
            </div>
          ) : currentQuestion.layout === "vertical" ? (
            <div className="min-w-[180px] rounded-2xl border border-stone-100 bg-stone-50 px-8 py-5 font-mono text-3xl font-bold tracking-tight text-stone-900 tabular-nums sm:text-4xl">
              <div className="flex flex-col items-end space-y-1.5">
                {currentQuestion.rows.map((row, idx) => (
                  <div key={idx} className="leading-tight">
                    {row}
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t-2 border-stone-300 pt-2 text-right text-sm font-medium text-stone-400">
                = ?
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-stone-100 bg-stone-50 px-8 py-7 text-center font-mono text-3xl font-bold tracking-tight text-stone-900 tabular-nums sm:text-5xl">
              {currentQuestion.prompt}
            </div>
          )}

          {/* Answer Input */}
          <div className="mt-6 flex w-full max-w-sm items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              inputMode="decimal"
              autoFocus
              value={answerInput}
              onChange={(e) => sanitizeAndSetInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type answer & press Enter"
              aria-label="Answer input"
              className="w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-3 text-center font-mono text-2xl font-bold text-stone-900 tabular-nums focus:border-amber-600 focus:ring-2 focus:ring-amber-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={submitCurrentAnswer}
              className="flex h-[54px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700"
            >
              <Check className="h-5 w-5" />
              <span className="hidden sm:inline">Next</span>
            </button>
          </div>

          {/* Optional Bead Hint Toggle */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-amber-700"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {showHint ? "Hide Abacus Tip" : "Show Abacus Tip"}
            </button>
            {showHint && (
              <p className="mt-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-center text-xs text-amber-900">
                {currentQuestion.abacusHint}
              </p>
            )}
          </div>
        </div>

        {/* Touch / Tablet Speed Keypad */}
        <div className="mx-auto mt-6 grid max-w-xs grid-cols-4 gap-2 sm:max-w-sm">
          {[
            "7",
            "8",
            "9",
            "BACK",
            "4",
            "5",
            "6",
            "CLEAR",
            "1",
            "2",
            "3",
            "-",
            "0",
            ".",
            "SUBMIT",
          ].map((k) => {
            if (k === "SUBMIT") {
              return (
                <button
                  key={k}
                  type="button"
                  onClick={submitCurrentAnswer}
                  className="col-span-2 rounded-xl bg-stone-900 py-3 text-sm font-bold text-white active:scale-[0.98]"
                >
                  Enter ↵
                </button>
              );
            }
            if (k === "BACK") {
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => pressKeypad("BACK")}
                  aria-label="Backspace"
                  className="flex items-center justify-center rounded-xl border border-stone-200 bg-stone-100 py-3 text-stone-700 hover:bg-stone-200 active:scale-[0.98]"
                >
                  <Delete className="h-5 w-5" />
                </button>
              );
            }
            if (k === "CLEAR") {
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => pressKeypad("CLEAR")}
                  className="rounded-xl border border-stone-200 bg-stone-100 py-3 text-xs font-bold text-stone-700 hover:bg-stone-200 active:scale-[0.98]"
                >
                  CLR
                </button>
              );
            }
            const disabledDot = k === "." && !levelDef.allowDecimals;
            return (
              <button
                key={k}
                type="button"
                disabled={disabledDot}
                onClick={() => pressKeypad(k)}
                className="rounded-xl border border-stone-200 bg-stone-50 py-3 font-mono text-lg font-bold text-stone-900 hover:bg-stone-100 active:scale-[0.98] disabled:opacity-35"
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
