# Cirqle

> Find home services your network already trusts

A trust-based home services marketplace. Vendors are ranked by proximity and by who in your real contact network has actually hired them. Phone numbers are hashed client-side — names and raw numbers never leave your device.

---

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. In **SQL Editor**, run `scripts/schema.sql` (enables PostGIS, creates all tables and triggers)
3. Run `scripts/seed.sql` to populate test data
4. Copy your **Project URL**, **anon key**, and **service role key** from Project Settings → API

### 2. Twilio Verify (OTP)

1. Create an account at [twilio.com](https://twilio.com)
2. Create a **Verify Service** (Console → Verify → Services)
3. Copy your **Account SID**, **Auth Token**, and **Verify Service SID**

> **Dev mode**: If Twilio env vars are not set, the app skips SMS and accepts OTP `123456` for any phone number.

### 3. Environment variables

```bash
cp .env.example .env.local
# Fill in all values
openssl rand -base64 32   # for NEXTAUTH_SECRET
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Auth | Custom phone OTP (Twilio Verify) + JWT cookies (jose) |
| Contacts | Web Contacts API (mobile) / CSV upload (desktop) |
| Contact matching | SHA-256 hashed phone numbers — hashed client-side |
| Database | PostgreSQL via Supabase + PostGIS |
| Styling | Tailwind CSS |

## Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/onboarding` | Phone OTP → location → contacts (2-step signup) |
| `/home` | Dashboard with category grid + network feed |
| `/search` | Results ranked by trust degree + proximity |
| `/vendor/[id]` | Profile, contact hires, all reviews, rate/quote |

## Privacy model

- Phone numbers are hashed with SHA-256 **on the client** before upload
- Raw phone numbers and contact names are **never sent to the server**
- Contact names are resolved client-side from the user's own contacts list
- A user can see which contacts hired a vendor, but contacts are never notified

## Test user (dev mode)

```
Phone: +12065550001
OTP:   123456
```

This user has 1st-degree contacts (users 2, 3, 4) and 2nd-degree via user 4 → users 5 and 6. See `scripts/seed.sql` for the full trust graph.
