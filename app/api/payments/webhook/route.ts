import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs } from "@/lib/mockDb";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { sendSMS } from "@/lib/exotel";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);
  if (event.event !== "payment.captured") return NextResponse.json({ ok: true });

  const payment = event.payload?.payment?.entity;
  const notes = payment?.notes ?? {};
  const job_id = notes.job_id;
  const razorpay_payment_id = payment?.id;

  if (!job_id) return NextResponse.json({ ok: true });

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (job) Object.assign(job, { payment_status: "paid", razorpay_payment_id });
    return NextResponse.json({ ok: true });
  }

  const db = supabaseAdmin();
  await db.from("jobs").update({ payment_status: "paid", razorpay_payment_id }).eq("id", job_id);
  console.log(`[Exotel] Payment confirmed SMS to vendor and customer for job ${job_id}`);
  return NextResponse.json({ ok: true });
}
