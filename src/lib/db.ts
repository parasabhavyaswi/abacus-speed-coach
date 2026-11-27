import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getConceptDrill } from "@/lib/levels";
import type {
  BestLevelScore,
  GeminiCoachAnalysis,
  ProfilePublic,
  ProfileRecord,
  QuestionAttempt,
  QuestionCountOption,
  TestSessionRecord,
  TimerMode,
} from "@/types/abacus";

export type StorageMode = "supabase" | "local-dev" | "unconfigured-vercel";

interface LocalStoreShape {
  profiles: ProfileRecord[];
  sessions: TestSessionRecord[];
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_SUPABASE_URL?.trim() ||
    process.env.STORAGE_SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_STORAGE_SUPABASE_URL?.trim() ||
    process.env.STORAGE_URL?.trim() ||
    "";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.STORAGE_SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.STORAGE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_STORAGE_SUPABASE_ANON_KEY?.trim() ||
    "";
  if (!url || !key || url.includes("your-project-id")) {
    return null;
  }
  return { url, key };
}

export function getStorageMode(): StorageMode {
  if (getSupabaseConfig()) return "supabase";
  if (process.env.VERCEL === "1") return "unconfigured-vercel";
  return "local-dev";
}

function getSupabaseClient(): SupabaseClient {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error(
      "Cloud Database not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment variables."
    );
  }
  return createClient(cfg.url, cfg.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const LOCAL_DB_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_DB_FILE = path.join(LOCAL_DB_DIR, "abacus-db.json");

function readLocalStore(): LocalStoreShape {
  try {
    if (!fs.existsSync(LOCAL_DB_FILE)) {
      return { profiles: [], sessions: [] };
    }
    const raw = fs.readFileSync(LOCAL_DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreShape;
    return {
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { profiles: [], sessions: [] };
  }
}

function writeLocalStore(data: LocalStoreShape): void {
  if (!fs.existsSync(LOCAL_DB_DIR)) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

export function toPublicProfile(p: ProfileRecord): ProfilePublic {
  return {
    id: p.id,
    name: p.name,
    currentLevel: p.currentLevel,
    bestScores: p.bestScores || {},
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

function mapSupabaseProfile(row: Record<string, unknown>): ProfileRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    nameNormalized: String(row.name_normalized),
    pinHash: String(row.pin_hash),
    currentLevel: Number(row.current_level ?? 1),
    bestScores: (row.best_scores as Record<string, BestLevelScore>) || {},
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapSupabaseSession(row: Record<string, unknown>): TestSessionRecord {
  const level = Number(row.level);
  const conceptKey = String(row.concept_key || "mixed-exam");
  const fallbackConcept = getConceptDrill(level, conceptKey);
  const conceptLabel = String(row.concept_label || "").trim() || fallbackConcept.fullLabel;

  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    profileName: String(row.profile_name),
    level,
    conceptKey,
    conceptLabel,
    questionCount: Number(row.question_count) as QuestionCountOption,
    timerMode: String(row.timer_mode) as TimerMode,
    countdownLimitSec:
      row.countdown_limit_sec === null || row.countdown_limit_sec === undefined
        ? null
        : Number(row.countdown_limit_sec),
    score: Number(row.score),
    correctCount: Number(row.correct_count),
    incorrectCount: Number(row.incorrect_count),
    unansweredCount: Number(row.unanswered_count),
    accuracyPct: Number(row.accuracy_pct),
    totalTimeSec: Number(row.total_time_sec),
    avgSecPerQuestion: Number(row.avg_sec_per_question),
    targetSecPerQuestion: Number(row.target_sec_per_question),
    timedOut: Boolean(row.timed_out),
    weakAreas: String(row.weak_areas || ""),
    aiNotes: String(row.ai_notes || ""),
    aiAnalysis: (row.ai_analysis as GeminiCoachAnalysis | null) ?? null,
    questionResults: (row.question_results as QuestionAttempt[]) || [],
    createdAt: String(row.created_at),
  };
}

export async function listProfiles(): Promise<ProfilePublic[]> {
  const mode = getStorageMode();
  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, current_level, best_scores, created_at, updated_at")
      .order("name", { ascending: true });
    if (error) throw new Error(`Supabase listProfiles error: ${error.message}`);
    return (data || []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      currentLevel: Number(row.current_level ?? 1),
      bestScores: (row.best_scores as Record<string, BestLevelScore>) || {},
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));
  }

  if (mode === "unconfigured-vercel") {
    throw new Error(
      "Supabase environment variables are missing on Vercel. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  const store = readLocalStore();
  return store.profiles
    .map(toPublicProfile)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getProfileRecordById(
  id: string
): Promise<ProfileRecord | null> {
  const mode = getStorageMode();
  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`Supabase getProfile error: ${error.message}`);
    return data ? mapSupabaseProfile(data) : null;
  }

  if (mode === "unconfigured-vercel") {
    throw new Error("Supabase environment variables are missing on Vercel.");
  }

  const store = readLocalStore();
  return store.profiles.find((p) => p.id === id) || null;
}

export async function createProfileRecord(input: {
  name: string;
  pinHash: string;
  startingLevel: number;
}): Promise<ProfilePublic> {
  const trimmedName = input.name.trim();
  const normalized = trimmedName.toLowerCase();
  const now = new Date().toISOString();

  const mode = getStorageMode();
  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const { data: existing, error: checkError } = await supabase
      .from("profiles")
      .select("id")
      .eq("name_normalized", normalized)
      .maybeSingle();
    if (checkError) {
      throw new Error(`Supabase check error: ${checkError.message}`);
    }
    if (existing) {
      throw new Error("A profile with this name already exists.");
    }

    const { data, error } = await supabase
      .from("profiles")
      .insert({
        name: trimmedName,
        name_normalized: normalized,
        pin_hash: input.pinHash,
        current_level: input.startingLevel,
        best_scores: {},
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("A profile with this name already exists.");
      }
      throw new Error(`Supabase createProfile error: ${error.message}`);
    }
    return toPublicProfile(mapSupabaseProfile(data));
  }

  if (mode === "unconfigured-vercel") {
    throw new Error("Supabase environment variables are missing on Vercel.");
  }

  const store = readLocalStore();
  if (store.profiles.some((p) => p.nameNormalized === normalized)) {
    throw new Error("A profile with this name already exists.");
  }
  const created: ProfileRecord = {
    id: crypto.randomUUID(),
    name: trimmedName,
    nameNormalized: normalized,
    pinHash: input.pinHash,
    currentLevel: input.startingLevel,
    bestScores: {},
    createdAt: now,
    updatedAt: now,
  };
  store.profiles.push(created);
  writeLocalStore(store);
  return toPublicProfile(created);
}

export async function updateProfileProgress(
  profileId: string,
  updater: (current: ProfileRecord) => {
    currentLevel: number;
    bestScores: Record<string, BestLevelScore>;
  }
): Promise<ProfilePublic> {
  const existing = await getProfileRecordById(profileId);
  if (!existing) {
    throw new Error("Profile not found.");
  }
  const next = updater(existing);
  const now = new Date().toISOString();

  const mode = getStorageMode();
  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .update({
        current_level: next.currentLevel,
        best_scores: next.bestScores,
        updated_at: now,
      })
      .eq("id", profileId)
      .select("*")
      .single();
    if (error) {
      throw new Error(`Supabase updateProfile error: ${error.message}`);
    }
    return toPublicProfile(mapSupabaseProfile(data));
  }

  const store = readLocalStore();
  const idx = store.profiles.findIndex((p) => p.id === profileId);
  if (idx === -1) throw new Error("Profile not found.");
  store.profiles[idx] = {
    ...store.profiles[idx],
    currentLevel: next.currentLevel,
    bestScores: next.bestScores,
    updatedAt: now,
  };
  writeLocalStore(store);
  return toPublicProfile(store.profiles[idx]);
}

export async function listTestSessions(options?: {
  profileId?: string;
  limit?: number;
}): Promise<TestSessionRecord[]> {
  const limit = options?.limit ?? 200;
  const mode = getStorageMode();

  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    let query = supabase
      .from("test_sessions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (options?.profileId) {
      query = query.eq("profile_id", options.profileId);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Supabase listSessions error: ${error.message}`);
    }
    return (data || []).map(mapSupabaseSession);
  }

  if (mode === "unconfigured-vercel") {
    throw new Error("Supabase environment variables are missing on Vercel.");
  }

  const store = readLocalStore();
  let items = [...store.sessions];
  if (options?.profileId) {
    items = items.filter((s) => s.profileId === options.profileId);
  }
  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return items.slice(0, limit);
}

export async function getTestSessionById(
  sessionId: string
): Promise<TestSessionRecord | null> {
  const mode = getStorageMode();
  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("test_sessions")
      .select("*")
      .eq("id", sessionId)
      .maybeSingle();
    if (error) {
      throw new Error(`Supabase getSession error: ${error.message}`);
    }
    return data ? mapSupabaseSession(data) : null;
  }

  if (mode === "unconfigured-vercel") {
    throw new Error("Supabase environment variables are missing on Vercel.");
  }

  const store = readLocalStore();
  return store.sessions.find((s) => s.id === sessionId) || null;
}

export async function createTestSession(
  input: Omit<TestSessionRecord, "id" | "createdAt">
): Promise<TestSessionRecord> {
  const now = new Date().toISOString();
  const mode = getStorageMode();

  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const basePayload = {
      profile_id: input.profileId,
      profile_name: input.profileName,
      level: input.level,
      question_count: input.questionCount,
      timer_mode: input.timerMode,
      countdown_limit_sec: input.countdownLimitSec,
      score: input.score,
      correct_count: input.correctCount,
      incorrect_count: input.incorrectCount,
      unanswered_count: input.unansweredCount,
      accuracy_pct: input.accuracyPct,
      total_time_sec: input.totalTimeSec,
      avg_sec_per_question: input.avgSecPerQuestion,
      target_sec_per_question: input.targetSecPerQuestion,
      timed_out: input.timedOut,
      weak_areas: input.weakAreas,
      ai_notes: input.aiNotes,
      ai_analysis: input.aiAnalysis,
      question_results: input.questionResults,
    };

    const { data, error } = await supabase
      .from("test_sessions")
      .insert({
        ...basePayload,
        concept_key: input.conceptKey,
        concept_label: input.conceptLabel,
      })
      .select("*")
      .single();

    if (error) {
      // Resilient fallback if Supabase schema hasn't run ALTER TABLE for concept columns yet
      if (
        error.message.includes("concept_key") ||
        error.message.includes("concept_label")
      ) {
        const retry = await supabase
          .from("test_sessions")
          .insert(basePayload)
          .select("*")
          .single();
        if (retry.error) {
          throw new Error(`Supabase createSession error: ${retry.error.message}`);
        }
        const mapped = mapSupabaseSession(retry.data);
        return {
          ...mapped,
          conceptKey: input.conceptKey,
          conceptLabel: input.conceptLabel,
        };
      }
      throw new Error(`Supabase createSession error: ${error.message}`);
    }
    return mapSupabaseSession(data);
  }

  if (mode === "unconfigured-vercel") {
    throw new Error("Supabase environment variables are missing on Vercel.");
  }

  const store = readLocalStore();
  const created: TestSessionRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
  };
  store.sessions.unshift(created);
  writeLocalStore(store);
  return created;
}

export async function updateSessionCoachResult(
  sessionId: string,
  analysis: GeminiCoachAnalysis
): Promise<TestSessionRecord> {
  const mode = getStorageMode();
  if (mode === "supabase") {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("test_sessions")
      .update({
        weak_areas: analysis.weakAreasTag,
        ai_notes: analysis.summaryNote,
        ai_analysis: analysis,
      })
      .eq("id", sessionId)
      .select("*")
      .single();
    if (error) {
      throw new Error(`Supabase updateSessionCoach error: ${error.message}`);
    }
    return mapSupabaseSession(data);
  }

  const store = readLocalStore();
  const idx = store.sessions.findIndex((s) => s.id === sessionId);
  if (idx === -1) throw new Error("Session not found.");
  store.sessions[idx] = {
    ...store.sessions[idx],
    weakAreas: analysis.weakAreasTag,
    aiNotes: analysis.summaryNote,
    aiAnalysis: analysis,
  };
  writeLocalStore(store);
  return store.sessions[idx];
}
