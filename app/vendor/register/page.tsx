"use client";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { VendorCategory } from "@/types";

const CATEGORIES: VendorCategory[] = [
  "Electrician", "Plumber", "Carpenter", "AC Repair", "Painter",
  "Landscaper", "Handyman", "Deep Cleaning", "Pest Control", "Furniture Assembly",
];

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad"];

type Step = "phone" | "otp" | "profile";

export default function VendorRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState<VendorCategory | "">("");
  const [city, setCity] = useState("Bengaluru");
  const [locality, setLocality] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendOtp() {
    setLoading(true); setError("");
    const res = await fetch("/api/auth/send-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: `91${phone}` }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error); return; }
    if (data._dev_otp) setDevOtp(data._dev_otp);
    setStep("otp");
  }

  async function verifyOtp() {
    setLoading(true); setError("");
    const res = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: `91${phone}`, otp }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error); return; }
    setStep("profile");
  }

  async function registerVendor(e: FormEvent) {
    e.preventDefault();
    if (!businessName || !category || !city) return;
    setLoading(true);
    // Register vendor profile — for now just update location and redirect
    await fetch("/api/auth/update-location", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ city, lat: null, lng: null }) });
    setLoading(false);
    router.push("/vendor-dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <Logo size={24} />
          <span className="font-semibold text-[#2C2C2A]">Vendor Registration</span>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Progress */}
          <div className="flex gap-1.5 mb-8">
            {(["phone", "otp", "profile"] as Step[]).map((s, i) => (
              <div key={s} className={`h-1 flex-1 rounded-full ${(["phone","otp","profile"]).indexOf(step) >= i ? "bg-[#1D9E75]" : "bg-gray-100"}`} />
            ))}
          </div>

          {step === "phone" && (
            <div>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-1">Vendor signup</h1>
              <p className="text-sm text-gray-500 mb-6">Enter your mobile number to get started.</p>
              <div className="flex border border-gray-200 rounded-lg overflow-hidden mb-4">
                <span className="px-4 py-3 bg-gray-50 text-sm text-gray-600 border-r border-gray-200">+91</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile number" className="flex-1 px-4 py-3 text-sm focus:outline-none" />
              </div>
              {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
              <button onClick={sendOtp} disabled={phone.length < 10 || loading}
                className="w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors">
                {loading ? "Sending…" : "Send OTP"}
              </button>
            </div>
          )}

          {step === "otp" && (
            <div>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-1">Verify OTP</h1>
              <p className="text-sm text-gray-500 mb-2">Sent to +91 {phone}</p>
              {devOtp && <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">Dev OTP: <strong>{devOtp}</strong></div>}
              <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit OTP" maxLength={6}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-center text-lg tracking-widest focus:outline-none focus:border-[#1D9E75] mb-4" />
              {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
              <button onClick={verifyOtp} disabled={otp.length < 6 || loading}
                className="w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50">
                {loading ? "Verifying…" : "Verify"}
              </button>
            </div>
          )}

          {step === "profile" && (
            <form onSubmit={registerVendor}>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-6">Business details</h1>
              <div className="space-y-4">
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Business name (e.g. Sharma Electricals)"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#1D9E75]" required />

                <select value={category} onChange={(e) => setCategory(e.target.value as VendorCategory)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#1D9E75]" required>
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>

                <select value={city} onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#1D9E75]">
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>

                <input value={locality} onChange={(e) => setLocality(e.target.value)}
                  placeholder="Locality (e.g. Koramangala, Indiranagar)"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#1D9E75]" />

                <button type="submit" disabled={!businessName || !category || loading}
                  className="w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors">
                  {loading ? "Saving…" : "Go to Dashboard →"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
