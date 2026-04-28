import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { runtimeJobs } from "@/lib/mockDb";
import { Job } from "@/types";

function toE164India(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return null;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { customer_phone } = await req.json();
  if (!customer_phone) return NextResponse.json({ error: "Customer phone required" }, { status: 400 });

  const e164 = toE164India(customer_phone);
  if (!e164) return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });

  const customer_phone_hash = createHash("sha256").update(e164).digest("hex");

  if (!isSupabaseConfigured()) {
    const job: Job = {
      id: `j-${Date.now()}`,
      vendor_id: session.id,
      customer_phone_hash,
      customer_user_id: null,
      status: "created" as const,
      otp_code: null,
      otp_expires_at: null,
      vendor_lat: session.location_lat,
      vendor_lng: session.location_lng,
      amount: null,
      payment_status: "unpaid" as const,
      razorpay_payment_id: null,
      rating: null,
      review: null,
      completed_at: null,
      created_at: new Date().toISOString(),
    };
    runtimeJobs.push(job);
    return NextResponse.json({ job_id: job.id });
  }

  const db = supabaseAdmin();
  const { data, error } = await db.from("jobs").insert({
    vendor_id: session.id,
    customer_phone_hash,
    status: "created",
    payment_status: "unpaid",
    vendor_lat: session.location_lat,
    vendor_lng: session.location_lng,
  }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ job_id: data.id });
}
