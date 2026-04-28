import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs } from "@/lib/mockDb";
import { sendSMS } from "@/lib/exotel";

function generate4Digit() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { job_id, lat, lng } = await req.json();
  if (!job_id) return NextResponse.json({ error: "job_id required" }, { status: 400 });

  const otp_code = generate4Digit();
  const otp_expires_at = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
    Object.assign(job, { status: "arrived", otp_code, otp_expires_at, vendor_lat: lat, vendor_lng: lng });
    // Log OTP in dev (would be sent via Exotel SMS to customer)
    console.log(`[Dev] OTP for job ${job_id}: ${otp_code}`);
    return NextResponse.json({ success: true, _dev_otp: otp_code });
  }

  const db = supabaseAdmin();
  const { data: job } = await db.from("jobs").select("customer_phone_hash, vendor_id").eq("id", job_id).single();
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

  await db.from("jobs").update({ status: "arrived", otp_code, otp_expires_at, vendor_lat: lat, vendor_lng: lng }).eq("id", job_id);

  // Get vendor name for SMS
  const { data: vendor } = await db.from("vendors").select("name").eq("id", job.vendor_id).single();
  const vendorName = vendor?.name ?? "Your vendor";

  // Send SMS to customer (phone from a lookup if registered)
  const msg = `${vendorName} has arrived. Share this OTP with them: ${otp_code} (valid for 10 minutes) -CIRQLE`;
  // Note: we'd need the customer's raw phone here. In prod, store masked phone separately for SMS.
  console.log(`[Exotel] OTP SMS: ${msg}`);

  return NextResponse.json({ success: true });
}
