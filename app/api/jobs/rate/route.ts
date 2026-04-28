import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs, getAllHireEvents, MOCK_VENDORS } from "@/lib/mockDb";

export async function POST(req: NextRequest) {
  const { job_id, rating, review } = await req.json();
  if (!job_id || !rating) return NextResponse.json({ error: "job_id and rating required" }, { status: 400 });
  if (rating < 1 || rating > 5) return NextResponse.json({ error: "Rating must be 1–5" }, { status: 400 });

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
    Object.assign(job, { status: "rated", rating, review: review ?? null });

    // Update hire_event rating
    const hire = [...getAllHireEvents()].reverse().find((h) => h.vendor_id === job.vendor_id && h.rating === null);
    if (hire) { hire.rating = rating; hire.review = review ?? null; }

    // Update vendor stats
    const vendor = MOCK_VENDORS.find((v) => v.id === job.vendor_id);
    if (vendor) {
      const all = getAllHireEvents().filter((h) => h.vendor_id === vendor.id && h.rating !== null);
      vendor.avg_rating = parseFloat((all.reduce((s, h) => s + (h.rating ?? 0), 0) / all.length).toFixed(1));
    }
    return NextResponse.json({ success: true });
  }

  const db = supabaseAdmin();
  await db.from("jobs").update({ status: "rated", rating, review: review ?? null }).eq("id", job_id);
  const { data: job } = await db.from("jobs").select("vendor_id").eq("id", job_id).single();
  if (job) {
    await db.from("hire_events").update({ rating, review: review ?? null }).eq("vendor_id", job.vendor_id).is("rating", null);
    // Trigger recompute via DB function (handled by trigger)
  }
  return NextResponse.json({ success: true });
}

// GET: fetch job for public rating page
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const job_id = searchParams.get("job_id");
  if (!job_id) return NextResponse.json({ error: "job_id required" }, { status: 400 });

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const vendor = MOCK_VENDORS.find((v) => v.id === job.vendor_id);
    return NextResponse.json({ job, vendor_name: vendor?.name ?? "Vendor" });
  }

  const db = supabaseAdmin();
  const { data: job } = await db.from("jobs").select("*, vendors(name)").eq("id", job_id).single();
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const vendorName = (job as Record<string, unknown> & { vendors?: { name?: string } }).vendors?.name ?? "Vendor";
  return NextResponse.json({ job, vendor_name: vendorName });
}
