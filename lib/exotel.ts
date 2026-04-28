// Exotel SMS helper
// In dev mode (no env vars), logs to console only

const EXOTEL_API_KEY = process.env.EXOTEL_API_KEY;
const EXOTEL_API_TOKEN = process.env.EXOTEL_API_TOKEN;
const EXOTEL_SID = process.env.EXOTEL_SID;
const EXOTEL_FROM = process.env.EXOTEL_PHONE_NUMBER ?? "CIRQLE";

export function isExotelConfigured() {
  return !!(EXOTEL_API_KEY && EXOTEL_API_TOKEN && EXOTEL_SID);
}

export async function sendSMS(to: string, message: string): Promise<boolean> {
  if (!isExotelConfigured()) {
    console.log(`[Exotel DEV] SMS to ${to}: ${message}`);
    return true;
  }
  try {
    const auth = Buffer.from(`${EXOTEL_API_KEY}:${EXOTEL_API_TOKEN}`).toString("base64");
    const res = await fetch(
      `https://api.exotel.com/v1/Accounts/${EXOTEL_SID}/Sms/send.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ From: EXOTEL_FROM, To: to, Body: message }),
      }
    );
    return res.ok;
  } catch (e) {
    console.error("Exotel SMS error:", e);
    return false;
  }
}

// In-memory OTP store for dev mode (production would use Redis/DB)
const otpStore = new Map<string, { otp: string; expires: number }>();

export function storeOTP(phone: string, otp: string) {
  otpStore.set(phone, { otp, expires: Date.now() + 10 * 60 * 1000 });
}

export function verifyOTP(phone: string, otp: string): boolean {
  const entry = otpStore.get(phone);
  if (!entry) return false;
  if (Date.now() > entry.expires) { otpStore.delete(phone); return false; }
  if (entry.otp !== otp) return false;
  otpStore.delete(phone);
  return true;
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
