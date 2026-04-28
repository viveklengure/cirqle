import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { MOCK_VENDORS, runtimeHireEvents } from "@/lib/mockDb";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { vendor_id, rating, review } = await req.json();
  if (!vendor_id || !rating) return NextResponse.json({ error: "vendor_id and rating required" }, { status: 400 });

  if (!isSupabaseConfigured()) {
    const id = `rh-${Date.now()}`;
    runtimeHireEvents.push({ id, user_id: session.id, vendor_id, rating, review: review ?? "", created_at: new Date().toISOString() });
    // Update mock vendor stats
    const vendor = MOCK_VENDORS.find((v) => v.id === vendor_id);
    if (vendor) {
      vendor.hire_count += 1;
      vendor.avg_rating = parseFloat(((vendor.avg_rating * (vendor.hire_count - 1) + rating) / vendor.hire_count).toFixed(1));
    }
    return NextResponse.json({ success: true });
  }

  const db = supabaseAdmin();
  const { error } = await db.from("hire_events").insert({ user_id: session.id, vendor_id, rating, review: review ?? null });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
