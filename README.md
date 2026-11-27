# Abacus Speed Coach (Levels 1–20)

A responsive Next.js + TypeScript web application built for **Vercel** deployment featuring Soroban Abacus & Mental Arithmetic practice across **Levels 1 to 20**, **PIN-protected user profiles** (no pre-installed names), a **Cloud Score Sheet** with Excel-compatible CSV export, and **Gemini AI weak-area coaching** (`gemini-2.5-flash`).

---

## Features

1. **Profile Creation & Dropdown + 4-Digit PIN Isolation**
   - Zero hardcoded or pre-installed user names.
   - Onboarding **"Create Profile"** screen (Name + 4-digit PIN + optional starting level 1–20).
   - PINs are salted and hashed server-side using `crypto.scryptSync`.
   - Profile switcher dropdown lists created profiles and unlocks via 4-digit PIN.

2. **Levels 1 to 20 Curriculum**
   - **L1–L4 (Foundation):** Direct bead moves, Small Friends (±5), Big Friends (±10), 2-digit intro.
   - **L5–L8 (Elementary):** 2-digit 4–6 row chains, 3-digit add/sub, 2×1 multiplication.
   - **L9–L12 (Intermediate):** 3×1 & 2×2 multiplication, exact division, 4-digit add/sub.
   - **L13–L16 (Advanced):** Decimals precision, signed/negative arithmetic, 8-row speed chains, 3×2 multiplication.
   - **L17–L20 (Master):** 5-digit add/sub, 4÷2 division, mixed masters, and Champion Anzan sprints.

3. **Strict Question Limits (10–100) & Adaptive Timer**
   - Pick **10, 20, 30, 40, 50, 60, 70, 80, 90, or 100** questions.
   - **Countdown** (auto-scaled to Level × Question Count, with Sprint / Standard / Relaxed presets) or **Stopwatch** mode.
   - Auto-finishes and grades at completion or timeout.

4. **Fast Practice Screen & Touch Keypad**
   - Keyboard (`Enter` for rapid submission) + mobile/tablet speed keypad.
   - Records per-question timing, accuracy, unanswered items, and total time.

5. **Cloud Database + Excel-Style Score Sheet**
   - Persists profiles and every test session in **Supabase Postgres**.
   - Spreadsheet-style view with Profile and Level filters plus **Download CSV (Excel)** button.

6. **Gemini API Coach (`gemini-2.5-flash`)**
   - Identifies **where you were slow**, **where to improve**, and **actionable next steps** (level/count/timer recommendations).
   - Includes an automatic rule-based fallback if `GEMINI_API_KEY` is missing, offline, or rate-limited.

---

## Setup Guide

### 1. Create Supabase Cloud Database
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Get a Free Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Set it as `GEMINI_API_KEY`.

### 3. Local Development
```bash
cp .env.example .env.local
# Fill in SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY, and AUTH_SECRET
npm install
npm run dev
```
> Note: In local development without Supabase credentials, the app uses a local JSON fallback in `.local-data/abacus-db.json` so you can test immediately. For production on Vercel, Supabase env vars are required.

### 4. Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [vercel.com](https://vercel.com).
3. Add the 4 environment variables in **Project Settings → Environment Variables**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `AUTH_SECRET` (any random 32+ character string)
4. Deploy!

---

## Verification Commands
```bash
npm test       # Runs Vitest unit tests (levels, PIN security, CSV, coach fallback)
npm run build  # Production Next.js TypeScript & bundle build
```
