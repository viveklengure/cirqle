import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs } from "@/lib/mockDb";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { job_id, otp } = await req.json();

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
    if (job.otp_code !== otp) return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
    if (job.otp_expires_at && new Date(job.otp_expires_at) < new Date()) return NextResponse.json({ error: "OTP expired" }, { status: 400 });
    Object.assign(job, { status: "otp_verified", otp_code: null });
    return NextResponse.json({ success: true });
  }

  const db = supabaseAdmin();
  const { data: job } = await db.from("jobs").select("otp_code, otp_expires_at, status").eq("id", job_id).single();
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (job.otp_code !== otp) return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
  if (job.otp_expires_at && new Date(job.otp_expires_at) < new Date()) return NextResponse.json({ error: "OTP has expired" }, { status: 400 });
  await db.from("jobs").update({ status: "otp_verified", otp_code: null }).eq("id", job_id);
  return NextResponse.json({ success: true });
}
