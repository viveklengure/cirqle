import { NextRequest, NextResponse } from "next/server";
import { sendSMS, generateOTP, storeOTP, isExotelConfigured } from "@/lib/exotel";

function toE164India(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  // Accept 10-digit Indian number starting with 6-9
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  // Accept with 91 prefix
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits[2])) return `+${digits}`;
  return null;
}

export async function POST(req: NextRequest) {
  const { phone } = await req.json();
  if (!phone) return NextResponse.json({ error: "Phone required" }, { status: 400 });

  const e164 = toE164India(phone);
  if (!e164) {
    return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9" }, { status: 400 });
  }

  const otp = generateOTP();
  storeOTP(e164, otp);

  if (!isExotelConfigured()) {
    // Dev mode — log OTP and return dev flag
    console.log(`[Dev OTP] ${e164} → ${otp}`);
    return NextResponse.json({ success: true, dev: true, _dev_otp: otp });
  }

  const message = `Your Cirqle OTP is ${otp}. Valid for 10 minutes. Do not share with anyone. -CIRQLE`;
  const sent = await sendSMS(e164, message);
  if (!sent) return NextResponse.json({ error: "SMS delivery failed. Try again." }, { status: 500 });

  return NextResponse.json({ success: true });
}
