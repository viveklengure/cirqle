import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs, runtimeHireEvents, MOCK_VENDORS } from "@/lib/mockDb";
import { sendSMS } from "@/lib/exotel";
import { createPaymentLink } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { job_id, amount } = await req.json();

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

    const vendorName = MOCK_VENDORS.find((v) => v.id === job.vendor_id)?.name ?? "Vendor";
    Object.assign(job, { status: "completed", amount: amount ?? null, completed_at: new Date().toISOString() });

    // Create hire_event
    runtimeHireEvents.push({ id: `he-${Date.now()}`, user_id: job.customer_user_id ?? session.id, vendor_id: job.vendor_id, rating: null, review: null, created_at: new Date().toISOString() });

    const ratingUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/rate/${job_id}`;
    console.log(`[Dev SMS] Rating request to customer: Rate ${vendorName} at ${ratingUrl}`);

    return NextResponse.json({ success: true, rating_url: ratingUrl });
  }

  const db = supabaseAdmin();
  await db.from("jobs").update({ status: "completed", amount: amount ?? null, completed_at: new Date().toISOString() }).eq("id", job_id);
  const { data: job } = await db.from("jobs").select("vendor_id, customer_user_id").eq("id", job_id).single();
  if (job) {
    await db.from("hire_events").insert({ user_id: job.customer_user_id ?? session.id, vendor_id: job.vendor_id, rating: null });
    const { data: vendor } = await db.from("vendors").select("name").eq("id", job.vendor_id).single();
    const ratingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/rate/${job_id}`;
    const msg = `${vendor?.name ?? "Vendor"} has completed the job. Rate them (1-5): ${ratingUrl} Or reply 1-5. Reply SKIP to ignore. -CIRQLE`;
    console.log(`[Exotel] Rating SMS: ${msg}`);
  }
  return NextResponse.json({ success: true });
}
