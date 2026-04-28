export function isRazorpayConfigured() {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function createPaymentLink(amount: number, description: string, customerPhone: string) {
  if (!isRazorpayConfigured()) {
    console.log(`[Razorpay DEV] Payment link for ₹${amount}: ${description} to ${customerPhone}`);
    return { short_url: "https://rzp.io/dev-mock-link", id: "mock_payment_link" };
  }
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: amount * 100, // paise
      currency: "INR",
      description,
      customer: { contact: customerPhone },
      notify: { sms: true },
    }),
  });
  return res.json();
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return true; // dev
  const crypto = require("crypto");
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");
  return expected === signature;
}
