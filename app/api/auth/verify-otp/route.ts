import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { createSession, sessionCookieOptions } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { verifyOTP } from "@/lib/exotel";
import { runtimeUsers } from "@/lib/mockDb";

function toE164India(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits[2])) return `+${digits}`;
  return null;
}

function hashPhone(e164: string): string {
  return createHash("sha256").update(e164).digest("hex");
}

export async function POST(req: NextRequest) {
  const { phone, otp } = await req.json();
  if (!phone || !otp) return NextResponse.json({ error: "Phone and OTP required" }, { status: 400 });

  const e164 = toE164India(phone);
  if (!e164) return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });

  // Verify OTP via stored code (works for both Exotel and dev mode)
  const valid = verifyOTP(e164, otp);
  if (!valid) return NextResponse.json({ error: "Invalid OTP. Please try again." }, { status: 400 });

  const phone_hash = hashPhone(e164);
  let userId: string;
  let city = "";
  let location_lat: number | null = null;
  let location_lng: number | null = null;

  if (isSupabaseConfigured()) {
    const db = supabaseAdmin();
    const { data: user, error } = await db
      .from("users")
      .upsert({ phone_hash, city: null, location_lat: null, location_lng: null }, { onConflict: "phone_hash" })
      .select("id, city, location_lat, location_lng")
      .single();
    if (error || !user) return NextResponse.json({ error: "DB error" }, { status: 500 });
    userId = user.id;
    city = user.city ?? "";
    location_lat = user.location_lat;
    location_lng = user.location_lng;
  } else {
    let user = runtimeUsers.get(phone_hash);
    if (!user) {
      user = { id: `mock-${phone_hash.slice(0, 8)}`, phone_hash, city: "", location_lat: null as any, location_lng: null as any, created_at: new Date().toISOString() };
      runtimeUsers.set(phone_hash, user);
    }
    userId = user.id;
    city = user.city ?? "";
    location_lat = user.location_lat ?? null;
    location_lng = user.location_lng ?? null;
  }

  const token_jwt = await createSession({ id: userId, city, location_lat, location_lng });
  const res = NextResponse.json({ success: true });
  res.cookies.set(sessionCookieOptions(token_jwt));
  return res;
}
