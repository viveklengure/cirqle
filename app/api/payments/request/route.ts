import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs } from "@/lib/mockDb";
import { createPaymentLink } from "@/lib/razorpay";
import { sendSMS } from "@/lib/exotel";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { job_id, amount } = await req.json();
  if (!job_id || !amount) return NextResponse.json({ error: "job_id and amount required" }, { status: 400 });

  const link = await createPaymentLink(amount, `Cirqle payment for job ${job_id}`, "");

  if (!isSupabaseConfigured()) {
    const job = getAllJobs().find((j) => j.id === job_id);
    if (job) Object.assign(job, { amount, payment_status: "requested" });
    console.log(`[Dev] Payment link: ${link.short_url}`);
    return NextResponse.json({ payment_link: link.short_url });
  }

  const db = supabaseAdmin();
  await db.from("jobs").update({ amount, payment_status: "requested" }).eq("id", job_id);
  const msg = `Payment request: ₹${amount}. Pay via UPI: ${link.short_url} -CIRQLE`;
  console.log(`[Exotel] Payment SMS: ${msg}`);
  return NextResponse.json({ payment_link: link.short_url });
}
