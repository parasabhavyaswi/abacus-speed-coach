"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Calculator,
  Cloud,
  Database,
  LogOut,
  Sliders,
  Sparkles,
  Table2,
  UserCheck,
} from "lucide-react";
import PracticeConfig from "@/components/PracticeConfig";
import PracticeRunner from "@/components/PracticeRunner";
import ProfileGate from "@/components/ProfileGate";
import ScoreSheetView from "@/components/ScoreSheetView";
import SessionSummary from "@/components/SessionSummary";
import {
  generateQuestions,
  getConceptDrill,
  getRecommendedCountdownSec,
} from "@/lib/levels";
import type {
  ProfilePublic,
  QuestionAttempt,
  QuestionCountOption,
  QuestionItem,
  TestSessionRecord,
  TimerMode,
} from "@/types/abacus";

type AppView = "gate" | "setup" | "practice" | "summary" | "sheet";

export default function HomePage() {
  const [profiles, setProfiles] = useState<ProfilePublic[]>([]);
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [activeProfile, setActiveProfile] = useState<ProfilePublic | null>(null);
  const [authToken, setAuthToken] = useState<string>("");

  const [view, setView] = useState<AppView>("gate");
  const [storageMode, setStorageMode] = useState<string>("loading");
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(false);

  // Practice setup state
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedConceptKey, setSelectedConceptKey] =
    useState<string>("mixed-exam");
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(20);
  const [timerMode, setTimerMode] = useState<TimerMode>("countdown");
  const [customCountdownSec, setCustomCountdownSec] = useState<number | null>(
    null
  );

  // Active test state
  const [activeQuestions, setActiveQuestions] = useState<QuestionItem[]>([]);
  const [activeConceptLabel, setActiveConceptLabel] = useState<string>("");
  const [activeCountdownLimit, setActiveCountdownLimit] = useState<
    number | null
  >(null);

  // Completed session & AI coaching state
  const [latestSession, setLatestSession] = useState<TestSessionRecord | null>(
    null
  );
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState("");
  const [saveError, setSaveError] = useState("");

  // Cloud score sheet state
  const [sessions, setSessions] = useState<TestSessionRecord[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const loadProfilesAndHealth = useCallback(async () => {
    setProfilesLoading(true);
    try {
      const [pRes, hRes] = await Promise.all([
        fetch("/api/profiles"),
        fetch("/api/health"),
      ]);
      if (pRes.ok) {
        const pData = await pRes.json();
        setProfiles(pData.profiles || []);
      }
      if (hRes.ok) {
        const hData = await hRes.json();
        setStorageMode(hData.storageMode || "unknown");
        setGeminiConfigured(Boolean(hData.geminiConfigured));
      }
    } catch {
      // ignore initial error
    } finally {
      setProfilesLoading(false);
    }
  }, []);

  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const res = await fetch("/api/sessions?limit=200");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfilesAndHealth();
    loadSessions();
  }, [loadProfilesAndHealth, loadSessions]);

  function handleProfileUnlocked(profile: ProfilePublic, token: string) {
    setActiveProfile(profile);
    setAuthToken(token);
    setSelectedLevel(profile.currentLevel);
    setSelectedConceptKey("mixed-exam");
    setCustomCountdownSec(null);
    setView("setup");
  }

  function handleProfileCreated(profile: ProfilePublic, token: string) {
    setProfiles((prev) =>
      [...prev, profile].sort((a, b) => a.name.localeCompare(b.name))
    );
    handleProfileUnlocked(profile, token);
  }

  function handleLockProfile() {
    setActiveProfile(null);
    setAuthToken("");
    setLatestSession(null);
    setView("gate");
  }

  function startTest(
    overrideLevel?: number,
    overrideCount?: QuestionCountOption
  ) {
    const lvl = overrideLevel ?? selectedLevel;
    const cnt = overrideCount ?? questionCount;
    const cKey =
      overrideLevel !== undefined && overrideLevel !== selectedLevel
        ? "mixed-exam"
        : selectedConceptKey;

    if (overrideLevel !== undefined) {
      setSelectedLevel(overrideLevel);
      if (overrideLevel !== selectedLevel) setSelectedConceptKey("mixed-exam");
    }
    if (overrideCount !== undefined) setQuestionCount(overrideCount);

    const concept = getConceptDrill(lvl, cKey);
    const qs = generateQuestions(lvl, cnt, concept.key);
    const limitSec =
      timerMode === "countdown"
        ? overrideLevel !== undefined || overrideCount !== undefined
          ? getRecommendedCountdownSec(lvl, cnt, concept.key)
          : customCountdownSec ??
            getRecommendedCountdownSec(lvl, cnt, concept.key)
        : null;

    setActiveQuestions(qs);
    setActiveConceptLabel(concept.fullLabel);
    setActiveCountdownLimit(limitSec);
    setSaveError("");
    setCoachError("");
    setView("practice");
  }

  async function handleTestComplete(payload: {
    questionResults: QuestionAttempt[];
    totalTimeSec: number;
    timedOut: boolean;
  }) {
    if (!activeProfile || !authToken) return;
    setView("summary");
    setCoachLoading(true);
    setCoachError("");
    setSaveError("");

    try {
      const saveRes = await fetch("/api/sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          level: selectedLevel,
          conceptKey: selectedConceptKey,
          questionCount,
          timerMode,
          countdownLimitSec: activeCountdownLimit,
          totalTimeSec: payload.totalTimeSec,
          timedOut: payload.timedOut,
          questionResults: payload.questionResults,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        setSaveError(saveData.error || "Failed to save session to database.");
        setCoachLoading(false);
        return;
      }

      const savedSession: TestSessionRecord = saveData.session;
      const updatedProfile: ProfilePublic = saveData.profile;

      setLatestSession(savedSession);
      setActiveProfile(updatedProfile);
      setProfiles((prev) =>
        prev.map((p) => (p.id === updatedProfile.id ? updatedProfile : p))
      );

      // Run Gemini coaching evaluation
      const coachRes = await fetch("/api/coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ sessionId: savedSession.id }),
      });
      const coachData = await coachRes.json();
      if (coachRes.ok && coachData.session) {
        setLatestSession(coachData.session);
      } else {
        setCoachError(coachData.error || "Could not generate AI coaching.");
      }

      await loadSessions();
    } catch {
      setCoachError("Network error while saving and analyzing session.");
    } finally {
      setCoachLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white shadow-sm">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-stone-900 sm:text-lg">
                Abacus Speed Coach
              </h1>
              <p className="text-[11px] font-medium text-stone-500">
                Levels 1–20 · Cloud Score Sheet · Gemini AI Coach
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeProfile && view !== "practice" && (
              <>
                <div className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{activeProfile.name}</span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                    L{activeProfile.currentLevel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setView("setup")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    view === "setup" || view === "summary"
                      ? "bg-stone-900 text-white"
                      : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Practice
                </button>

                <button
                  type="button"
                  onClick={() => {
                    loadSessions();
                    setView("sheet");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    view === "sheet"
                      ? "bg-emerald-700 text-white"
                      : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" />
                  Score Sheet
                </button>

                <button
                  type="button"
                  onClick={handleLockProfile}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Switch
                </button>
              </>
            )}

            {!activeProfile && (
              <button
                type="button"
                onClick={() => {
                  loadSessions();
                  setView(view === "sheet" ? "gate" : "sheet");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Table2 className="h-3.5 w-3.5" />
                {view === "sheet" ? "Back to Profiles" : "View Score Sheet"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {saveError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {saveError}
          </div>
        )}

        {view === "gate" && (
          <ProfileGate
            profiles={profiles}
            loading={profilesLoading}
            onUnlocked={handleProfileUnlocked}
            onProfileCreated={handleProfileCreated}
          />
        )}

        {view === "setup" && activeProfile && (
          <PracticeConfig
            profile={activeProfile}
            selectedLevel={selectedLevel}
            selectedConceptKey={selectedConceptKey}
            questionCount={questionCount}
            timerMode={timerMode}
            customCountdownSec={customCountdownSec}
            onSelectLevel={setSelectedLevel}
            onSelectConceptKey={setSelectedConceptKey}
            onSelectQuestionCount={setQuestionCount}
            onSelectTimerMode={setTimerMode}
            onChangeCustomCountdownSec={setCustomCountdownSec}
            onStartTest={() => startTest()}
          />
        )}

        {view === "practice" && activeProfile && (
          <PracticeRunner
            profileName={activeProfile.name}
            level={selectedLevel}
            conceptLabel={activeConceptLabel}
            questions={activeQuestions}
            timerMode={timerMode}
            countdownLimitSec={activeCountdownLimit}
            onCancel={() => setView("setup")}
            onComplete={handleTestComplete}
          />
        )}

        {view === "summary" && latestSession && (
          <SessionSummary
            session={latestSession}
            coachLoading={coachLoading}
            coachError={coachError}
            onRetryPractice={(lvl, cnt) => startTest(lvl, cnt)}
            onOpenScoreSheet={() => {
              loadSessions();
              setView("sheet");
            }}
            onBackToSetup={() => setView("setup")}
          />
        )}

        {view === "sheet" && (
          <ScoreSheetView
            profiles={profiles}
            sessions={sessions}
            activeProfileId={activeProfile?.id}
            loading={sessionsLoading}
            onRefresh={loadSessions}
          />
        )}
      </main>

      {/* Environment Status Footer */}
      <footer className="border-t border-stone-200 bg-white px-4 py-3 text-xs text-stone-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              {storageMode === "supabase" ? (
                <>
                  <Cloud className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Cloud DB: Supabase Connected</span>
                </>
              ) : storageMode === "unconfigured-vercel" ? (
                <>
                  <Database className="h-3.5 w-3.5 text-rose-600" />
                  <span className="text-rose-700">
                    Cloud DB not configured — set SUPABASE_URL &amp;
                    SUPABASE_SERVICE_ROLE_KEY in Vercel
                  </span>
                </>
              ) : (
                <>
                  <Database className="h-3.5 w-3.5 text-amber-600" />
                  <span>
                    Storage: Local Dev Store (set SUPABASE_URL for Cloud DB)
                  </span>
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Sparkles
                className={`h-3.5 w-3.5 ${
                  geminiConfigured ? "text-emerald-600" : "text-stone-400"
                }`}
              />
              <span>
                {geminiConfigured
                  ? "Gemini 2.5 Flash Coach Active"
                  : "Gemini Key Missing (Using Fallback Coach)"}
              </span>
            </span>
          </div>

          <span className="font-mono text-[11px] text-stone-400">
            Soroban &amp; Anzan Levels 1–20
          </span>
        </div>
      </footer>
    </div>
  );
}
