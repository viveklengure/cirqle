import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { getAllJobs } from "@/lib/mockDb";
import { sendSMS } from "@/lib/exotel";

// Exotel two-way SMS webhook — public, no auth
export async function POST(req: NextRequest) {
  const body: Record<string, string> = {};
  try {
    const text = await req.text();
    // Exotel sends form-encoded data
    for (const pair of text.split("&")) {
      const [k, v] = pair.split("=");
      body[decodeURIComponent(k)] = decodeURIComponent(v ?? "");
    }
  } catch {}

  const from = body["From"] ?? body["from"] ?? "";
  const message = (body["Body"] ?? body["body"] ?? "").trim().toUpperCase();

  // Log to sms_logs
  if (isSupabaseConfigured()) {
    const db = supabaseAdmin();
    await db.from("sms_logs").insert({ from_number: from, body: message, processed: false });
  } else {
    console.log(`[SMS Webhook] From: ${from}, Message: ${message}`);
  }

  let reply = "";

  // Find vendor's latest active job by phone
  const jobs = getAllJobs().filter((j) => j.status !== "completed" && j.status !== "rated");

  if (message === "ARRIVED") {
    const job = jobs.find((j) => j.status === "created");
    if (job) {
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      Object.assign(job, { status: "arrived", otp_code: otp, otp_expires_at: new Date(Date.now() + 10 * 60000).toISOString() });
      reply = `OTP sent to customer. Share this OTP with them: ${otp}`;
    } else {
      reply = "No active job found. Please create a job first.";
    }
  } else if (message.startsWith("OTP ")) {
    const otp = message.split(" ")[1];
    const job = jobs.find((j) => j.status === "arrived" && j.otp_code === otp);
    if (job) {
      if (job.otp_expires_at && new Date(job.otp_expires_at) < new Date()) {
        reply = "OTP has expired. Ask the customer for a new OTP.";
      } else {
        Object.assign(job, { status: "otp_verified", otp_code: null });
        reply = "OTP verified! You can start work now. Reply DONE when finished.";
      }
    } else {
      reply = "Incorrect OTP. Please try again.";
    }
  } else if (message === "DONE") {
    const job = jobs.find((j) => j.status === "otp_verified");
    if (job) {
      Object.assign(job, { status: "completed", completed_at: new Date().toISOString() });
      const ratingUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/rate/${job.id}`;
      reply = `Job complete! Rating SMS sent to customer. ${ratingUrl}`;
    } else {
      reply = "No in-progress job found.";
    }
  } else if (/^[1-5]$/.test(message)) {
    reply = "Thank you! Your rating has been received. -Cirqle";
  } else if (message === "SKIP") {
    reply = "No problem! Thanks for using Cirqle.";
  } else {
    reply = "Cirqle commands: ARRIVED · OTP [code] · DONE\nCustomer: Reply 1-5 to rate your vendor.";
  }

  // Exotel expects XML response
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>${reply}</Say>
</Response>`;

  if (from && reply) {
    await sendSMS(from, reply);
  }

  return new NextResponse(xml, { headers: { "Content-Type": "application/xml" } });
}
