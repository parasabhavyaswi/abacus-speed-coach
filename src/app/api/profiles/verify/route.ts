import { NextRequest, NextResponse } from "next/server";
import { isValidPin, signProfileToken, verifyPin } from "@/lib/crypto";
import { getProfileRecordById, toPublicProfile } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { profileId?: string; pin?: string };
    const profileId = (body.profileId ?? "").trim();
    const pin = String(body.pin ?? "").trim();

    if (!profileId) {
      return NextResponse.json(
        { error: "Please select a profile from the dropdown." },
        { status: 400 }
      );
    }

    if (!isValidPin(pin)) {
      return NextResponse.json(
        { error: "Enter your 4-digit PIN." },
        { status: 400 }
      );
    }

    const record = await getProfileRecordById(profileId);
    if (!record) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    if (!verifyPin(pin, record.pinHash)) {
      return NextResponse.json(
        { error: "Incorrect 4-digit PIN for this profile." },
        { status: 401 }
      );
    }

    const token = signProfileToken(record.id);
    return NextResponse.json({
      profile: toPublicProfile(record),
      token,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "PIN verification failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
