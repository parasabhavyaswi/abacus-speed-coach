import { NextRequest, NextResponse } from "next/server";
import { hashPin, isValidPin, signProfileToken, verifyProfileToken } from "@/lib/crypto";
import {
  createProfileRecord,
  listProfiles,
  updateProfileProgress,
} from "@/lib/db";

export async function GET() {
  try {
    const profiles = await listProfiles();
    return NextResponse.json({ profiles });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load profiles";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      pin?: string;
      startingLevel?: number;
    };

    const name = (body.name ?? "").trim();
    const pin = String(body.pin ?? "").trim();
    const startingLevel = Math.max(
      1,
      Math.min(20, Math.round(Number(body.startingLevel) || 1))
    );

    if (name.length < 2 || name.length > 40) {
      return NextResponse.json(
        { error: "Profile name must be between 2 and 40 characters." },
        { status: 400 }
      );
    }

    if (!isValidPin(pin)) {
      return NextResponse.json(
        { error: "PIN must be exactly 4 digits (0-9)." },
        { status: 400 }
      );
    }

    const pinHash = hashPin(pin);
    const profile = await createProfileRecord({
      name,
      pinHash,
      startingLevel,
    });
    const token = signProfileToken(profile.id);

    return NextResponse.json({ profile, token }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create profile";
    const status = msg.toLowerCase().includes("already exists") ? 409 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";
    const payload = verifyProfileToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Profile PIN unlock required." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as { currentLevel?: number };
    const nextLevel = Math.max(
      1,
      Math.min(20, Math.round(Number(body.currentLevel) || 1))
    );

    const updated = await updateProfileProgress(payload.profileId, (curr) => ({
      currentLevel: nextLevel,
      bestScores: curr.bestScores,
    }));

    return NextResponse.json({ profile: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update profile";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
