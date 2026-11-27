"use client";

import React, { useState } from "react";
import { KeyRound, LockOpen, PlusCircle, ShieldCheck, UserPlus } from "lucide-react";
import type { ProfilePublic } from "@/types/abacus";

interface ProfileGateProps {
  profiles: ProfilePublic[];
  loading: boolean;
  onUnlocked: (profile: ProfilePublic, token: string) => void;
  onProfileCreated: (profile: ProfilePublic, token: string) => void;
}

export default function ProfileGate({
  profiles,
  loading,
  onUnlocked,
  onProfileCreated,
}: ProfileGateProps) {
  const hasProfiles = profiles.length > 0;
  const [mode, setMode] = useState<"unlock" | "create">(
    hasProfiles ? "unlock" : "create"
  );

  // Keep default mode synced if profiles load asynchronously on first mount
  React.useEffect(() => {
    if (!loading && profiles.length === 0) {
      setMode("create");
    } else if (!loading && profiles.length > 0 && !selectedProfileId) {
      setSelectedProfileId(profiles[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, profiles]);

  // Unlock state
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    profiles[0]?.id ?? ""
  );
  const [unlockPin, setUnlockPin] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [unlockBusy, setUnlockBusy] = useState(false);

  // Create state
  const [newName, setNewName] = useState("");
  const [newPin, setNewPin] = useState("");
  const [startingLevel, setStartingLevel] = useState<number>(1);
  const [createError, setCreateError] = useState("");
  const [createBusy, setCreateBusy] = useState(false);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setUnlockError("");
    if (!selectedProfileId) {
      setUnlockError("Select your profile from the dropdown.");
      return;
    }
    if (!/^\d{4}$/.test(unlockPin)) {
      setUnlockError("Enter your 4-digit PIN.");
      return;
    }

    setUnlockBusy(true);
    try {
      const res = await fetch("/api/profiles/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: selectedProfileId, pin: unlockPin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUnlockError(data.error || "Could not unlock profile.");
        return;
      }
      setUnlockPin("");
      onUnlocked(data.profile, data.token);
    } catch {
      setUnlockError("Network error while verifying PIN.");
    } finally {
      setUnlockBusy(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    const trimmed = newName.trim();
    if (trimmed.length < 2) {
      setCreateError("Please enter a profile name (at least 2 characters).");
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setCreateError("Please set a 4-digit numeric PIN (e.g., 1234).");
      return;
    }

    setCreateBusy(true);
    try {
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmed,
          pin: newPin,
          startingLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Failed to create profile.");
        return;
      }
      setNewName("");
      setNewPin("");
      onProfileCreated(data.profile, data.token);
    } catch {
      setCreateError("Network error while creating profile.");
    } finally {
      setCreateBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {/* Top Banner */}
        <div className="border-b border-stone-100 bg-gradient-to-r from-amber-50 via-stone-50 to-orange-50 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-600 text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                {hasProfiles
                  ? "Select Your Profile & Unlock"
                  : "Create Your First Abacus Profile"}
              </h2>
              <p className="text-sm text-stone-600">
                Each student has a private 4-digit PIN and independent cloud scores.
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => setMode("unlock")}
              disabled={!hasProfiles}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === "unlock"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-45"
              }`}
            >
              <LockOpen className="h-4 w-4" />
              Profile Dropdown ({profiles.length})
            </button>
            <button
              type="button"
              onClick={() => setMode("create")}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === "create"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Create Profile
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-8 text-center text-sm text-stone-500">
              Loading cloud profiles...
            </div>
          ) : mode === "unlock" && hasProfiles ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-select"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  Choose Profile Name
                </label>
                <select
                  id="profile-select"
                  value={selectedProfileId}
                  onChange={(e) => {
                    setSelectedProfileId(e.target.value);
                    setUnlockError("");
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-900 shadow-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — Level {p.currentLevel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="unlock-pin"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  4-Digit PIN
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="unlock-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="\d{4}"
                    autoComplete="off"
                    placeholder="••••"
                    value={unlockPin}
                    onChange={(e) =>
                      setUnlockPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    className="w-full rounded-xl border border-stone-300 py-2.5 pr-4 pl-10 font-mono text-lg tracking-[0.4em] text-stone-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                  />
                </div>
              </div>

              {unlockError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                  {unlockError}
                </div>
              )}

              <button
                type="submit"
                disabled={unlockBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-60"
              >
                <LockOpen className="h-4 w-4" />
                {unlockBusy ? "Verifying PIN..." : "Unlock Profile & Start"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              {!hasProfiles && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
                  No pre-installed profiles exist. Create your own profile below—once saved to the Cloud Database, your name will appear in the profile dropdown.
                </div>
              )}

              <div>
                <label
                  htmlFor="new-profile-name"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  Student / User Name
                </label>
                <input
                  id="new-profile-name"
                  type="text"
                  maxLength={40}
                  placeholder="Enter your name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-profile-pin"
                    className="mb-1.5 block text-sm font-semibold text-stone-700"
                  >
                    Set 4-Digit PIN
                  </label>
                  <input
                    id="new-profile-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="\d{4}"
                    autoComplete="new-password"
                    placeholder="4 digits (0-9)"
                    value={newPin}
                    onChange={(e) =>
                      setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 font-mono text-base tracking-[0.3em] text-stone-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="starting-level"
                    className="mb-1.5 block text-sm font-semibold text-stone-700"
                  >
                    Starting Level (Optional)
                  </label>
                  <select
                    id="starting-level"
                    value={startingLevel}
                    onChange={(e) => setStartingLevel(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Level {lvl} {lvl === 1 ? "(Default)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {createError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                  {createError}
                </div>
              )}

              <button
                type="submit"
                disabled={createBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-60"
              >
                <PlusCircle className="h-4 w-4" />
                {createBusy ? "Saving Profile..." : "Create Profile & Unlock"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
