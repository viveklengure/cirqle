import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs, MOCK_VENDORS } from "@/lib/mockDb";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    // For demo, return jobs for the first mock vendor (v01)
    const vendorId = MOCK_VENDORS[0].id;
    const jobs = getAllJobs().filter((j) => j.vendor_id === vendorId || j.vendor_id === session.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return NextResponse.json({ jobs });
  }

  const db = supabaseAdmin();
  const { data } = await db.from("jobs").select("*").eq("vendor_id", session.id).order("created_at", { ascending: false });
  return NextResponse.json({ jobs: data ?? [] });
}
