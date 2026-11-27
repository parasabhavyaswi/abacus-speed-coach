"use client";

import React, { useMemo, useState } from "react";
import { Download, Filter, RefreshCw, Sparkles, Table2 } from "lucide-react";
import { buildSessionsCsv, formatSessionDate } from "@/lib/csv";
import type { ProfilePublic, TestSessionRecord } from "@/types/abacus";

interface ScoreSheetViewProps {
  profiles: ProfilePublic[];
  sessions: TestSessionRecord[];
  activeProfileId?: string;
  loading: boolean;
  onRefresh: () => void;
}

export default function ScoreSheetView({
  profiles,
  sessions,
  activeProfileId,
  loading,
  onRefresh,
}: ScoreSheetViewProps) {
  const [filterProfileId, setFilterProfileId] = useState<string>(
    activeProfileId || "ALL"
  );
  const [filterLevel, setFilterLevel] = useState<string>("ALL");
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (filterProfileId !== "ALL" && s.profileId !== filterProfileId) {
        return false;
      }
      if (filterLevel !== "ALL" && s.level !== Number(filterLevel)) {
        return false;
      }
      return true;
    });
  }, [filterLevel, filterProfileId, sessions]);

  function handleDownloadCsv() {
    const csvContent = buildSessionsCsv(filteredSessions);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const selectedName =
      filterProfileId === "ALL"
        ? "all-profiles"
        : profiles.find((p) => p.id === filterProfileId)?.name.replace(/\s+/g, "-") ||
          "profile";
    link.href = url;
    link.setAttribute(
      "download",
      `abacus-scores-${selectedName}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <Table2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">
              Cloud Score Sheet (Excel View)
            </h2>
            <p className="text-xs text-stone-500">
              Showing {filteredSessions.length} recorded test session
              {filteredSessions.length === 1 ? "" : "s"}.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5">
            <Filter className="h-3.5 w-3.5 text-stone-500" />
            <select
              aria-label="Filter by profile"
              value={filterProfileId}
              onChange={(e) => setFilterProfileId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-stone-800 focus:outline-none"
            >
              <option value="ALL">All Profiles</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Filter by level"
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-800 focus:outline-none"
          >
            <option value="ALL">All Levels (1–20)</option>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((lvl) => (
              <option key={lvl} value={String(lvl)}>
                Level {lvl}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={filteredSessions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV (Excel)
          </button>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-300 bg-stone-100 font-semibold text-stone-700">
                <th className="w-10 border-r border-stone-200 px-2.5 py-2.5 text-center font-mono text-[11px] text-stone-500">
                  Row
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5">
                  Date / Time
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5">
                  Profile Name
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5 text-center">
                  Level
                </th>
                <th className="min-w-[160px] whitespace-nowrap border-r border-stone-200 px-3 py-2.5">
                  Concept / Topic
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5 text-right">
                  Questions
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5 text-right">
                  Score
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5 text-right">
                  Accuracy %
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5 text-right">
                  Total Time
                </th>
                <th className="whitespace-nowrap border-r border-stone-200 px-3 py-2.5 text-right">
                  Avg Sec/Q
                </th>
                <th className="min-w-[140px] border-r border-stone-200 px-3 py-2.5">
                  Weak Areas
                </th>
                <th className="min-w-[260px] px-3 py-2.5">
                  AI Improvement Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-6 py-12 text-center text-sm text-stone-500"
                  >
                    {loading
                      ? "Loading cloud score sheet..."
                      : "No completed test sessions match this filter yet. Complete a practice test to populate the sheet."}
                  </td>
                </tr>
              ) : (
                filteredSessions.map((s, idx) => {
                  const isExpanded = expandedSessionId === s.id;
                  return (
                    <React.Fragment key={s.id}>
                      <tr
                        onClick={() =>
                          setExpandedSessionId(isExpanded ? null : s.id)
                        }
                        className={`cursor-pointer transition hover:bg-amber-50/60 ${
                          idx % 2 === 1 ? "bg-stone-50/60" : "bg-white"
                        }`}
                      >
                        <td className="border-r border-stone-200 bg-stone-100/70 px-2.5 py-2 text-center font-mono text-[11px] text-stone-500">
                          {idx + 1}
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 font-mono text-[11px] text-stone-700">
                          {formatSessionDate(s.createdAt)}
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 font-semibold text-stone-900">
                          {s.profileName}
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 text-center font-mono font-bold text-amber-800">
                          L{s.level}
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 font-medium text-stone-800">
                          {s.conceptLabel || `Level ${s.level} - Mixed / Exam Set`}
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 text-right font-mono text-stone-700">
                          {s.questionCount}
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 text-right font-mono font-semibold text-stone-900">
                          {s.score}/{s.questionCount}
                        </td>
                        <td
                          className={`whitespace-nowrap border-r border-stone-200 px-3 py-2 text-right font-mono font-bold ${
                            s.accuracyPct >= 90
                              ? "text-emerald-700"
                              : s.accuracyPct >= 75
                              ? "text-amber-700"
                              : "text-rose-700"
                          }`}
                        >
                          {s.accuracyPct.toFixed(1)}%
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 text-right font-mono text-stone-700">
                          {s.totalTimeSec.toFixed(1)}s
                        </td>
                        <td className="whitespace-nowrap border-r border-stone-200 px-3 py-2 text-right font-mono text-stone-800">
                          {s.avgSecPerQuestion.toFixed(2)}s
                        </td>
                        <td className="border-r border-stone-200 px-3 py-2 text-stone-700">
                          {s.weakAreas ? (
                            <span className="inline-block rounded bg-amber-100/80 px-1.5 py-0.5 font-mono text-[11px] text-amber-900">
                              {s.weakAreas}
                            </span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-stone-700">
                          {s.aiNotes || (
                            <span className="text-stone-400">
                              No AI note saved
                            </span>
                          )}
                        </td>
                      </tr>
                      {isExpanded && s.aiAnalysis && (
                        <tr className="bg-amber-50/50">
                          <td colSpan={12} className="border-t border-amber-200 p-4">
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                              <div>
                                <div className="flex items-center gap-1 text-[11px] font-bold uppercase text-amber-800">
                                  <Sparkles className="h-3 w-3" /> Where Slow
                                </div>
                                <p className="mt-1 text-xs text-stone-700">
                                  {s.aiAnalysis.whereSlow}
                                </p>
                              </div>
                              <div>
                                <div className="text-[11px] font-bold uppercase text-rose-800">
                                  Where To Improve
                                </div>
                                <p className="mt-1 text-xs text-stone-700">
                                  {s.aiAnalysis.whereToImprove}
                                </p>
                              </div>
                              <div>
                                <div className="text-[11px] font-bold uppercase text-stone-700">
                                  Actionable Steps
                                </div>
                                <ul className="mt-1 list-disc pl-4 text-xs text-stone-700">
                                  {s.aiAnalysis.actionableSteps.map((st, idx2) => (
                                    <li key={idx2}>{st}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
