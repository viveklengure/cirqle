import { NextRequest, NextResponse } from "next/server";
import { getSession, createSession, sessionCookieOptions } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { runtimeUsers } from "@/lib/mockDb";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { city, lat, lng } = await req.json();

  if (isSupabaseConfigured()) {
    const db = supabaseAdmin();
    await db.from("users").update({ city, location_lat: lat ?? null, location_lng: lng ?? null }).eq("id", session.id);
  } else {
    // Update in-memory user
    const entries = Array.from(runtimeUsers.entries());
    for (const [, user] of entries) {
      if (user.id === session.id) {
        user.city = city;
        user.location_lat = lat ?? null;
        user.location_lng = lng ?? null;
        break;
      }
    }
  }

  const newToken = await createSession({ ...session, city, location_lat: lat ?? null, location_lng: lng ?? null });
  const res = NextResponse.json({ success: true });
  res.cookies.set(sessionCookieOptions(newToken));
  return res;
}
