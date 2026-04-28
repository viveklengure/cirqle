"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { loadContactsFromBrowser, loadContactsFromCSV } from "@/lib/contactNames";

type Step = "phone" | "otp" | "location" | "contacts";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [city, setCity] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [contactsStatus, setContactsStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [matchedCount, setMatchedCount] = useState(0);
  const [devOtp, setDevOtp] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function sendOtp() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: `91${phone}` }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error ?? "Failed to send OTP"); return; }
    if (data._dev_otp) setDevOtp(data._dev_otp);
    setStep("otp");
  }

  async function verifyOtp() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: `91${phone}`, otp }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error ?? "Invalid OTP"); return; }
    setStep("location");
  }

  async function detectLocation() {
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        // Reverse geocode city name
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const detectedCity =
            data.address?.city ?? data.address?.town ?? data.address?.county ?? "Your area";
          setCity(detectedCity);
        } catch {
          setCity("Your area");
        }
        setLoading(false);
      },
      () => { setError("Location access denied. Enter your city manually."); setLoading(false); }
    );
  }

  async function saveLocation() {
    setLoading(true);
    await fetch("/api/auth/update-location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city, lat, lng }),
    });
    setLoading(false);
    setStep("contacts");
  }

  async function uploadHashes(hashes: string[]) {
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hashes }),
    });
    const data = await res.json();
    setMatchedCount(data.matched_user_ids?.length ?? 0);
  }

  async function connectContacts() {
    setContactsStatus("loading");
    try {
      const { hashes } = await loadContactsFromBrowser();
      await uploadHashes(hashes);
      setContactsStatus("done");
    } catch {
      setContactsStatus("error");
      setError("Contacts access denied or not supported.");
    }
  }

  async function handleCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setContactsStatus("loading");
    try {
      const text = await file.text();
      const { hashes } = await loadContactsFromCSV(text);
      await uploadHashes(hashes);
      setContactsStatus("done");
    } catch {
      setContactsStatus("error");
      setError("Failed to parse CSV.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <Logo size={22} />
          <span className="text-base font-semibold tracking-tight text-[#1a1a18]">Cirqle</span>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Progress */}
          <div className="flex gap-1.5 mb-8">
            {(["phone", "otp", "location", "contacts"] as Step[]).map((s, i) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  ["phone", "otp", "location", "contacts"].indexOf(step) >= i
                    ? "bg-[#1D9E75]"
                    : "bg-gray-100"
                }`}
              />
            ))}
          </div>

          {/* Step: Phone */}
          {step === "phone" && (
            <div>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-1">Enter your phone number</h1>
              <p className="text-sm text-gray-500 mb-6">We&apos;ll send a one-time code to verify it&apos;s you.</p>
              <div className="flex border border-gray-200 rounded-lg overflow-hidden mb-4">
                <span className="px-4 py-3 bg-gray-50 text-sm text-gray-600 border-r border-gray-200">+91</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile number"
                  className="flex-1 px-4 py-3 text-sm focus:outline-none"
                  onKeyDown={(e) => e.key === "Enter" && phone.length === 10 && sendOtp()}
                />
              </div>
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
              <button
                onClick={sendOtp}
                disabled={phone.length < 10 || loading}
                className="mt-4 w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors"
              >
                {loading ? "Sending…" : "Send code"}
              </button>
            </div>
          )}

          {/* Step: OTP */}
          {step === "otp" && (
            <div>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-1">Enter the code</h1>
              <p className="text-sm text-gray-500 mb-2">Sent to +91 {phone}</p>
              {devOtp && (
                <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
                  Dev OTP: <strong>{devOtp}</strong>
                </div>
              )}
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-center tracking-widest text-lg focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]"
                onKeyDown={(e) => e.key === "Enter" && otp.length === 6 && verifyOtp()}
              />
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
              <button
                onClick={verifyOtp}
                disabled={otp.length < 6 || loading}
                className="mt-4 w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors"
              >
                {loading ? "Verifying…" : "Verify"}
              </button>
              <button onClick={() => setStep("phone")} className="mt-3 w-full text-xs text-gray-400 hover:text-gray-600">
                ← Change number
              </button>
            </div>
          )}

          {/* Step: Location */}
          {step === "location" && (
            <div>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-1">Where are you?</h1>
              <p className="text-sm text-gray-500 mb-6">We use your location to show nearby vendors.</p>

              {!lat && (
                <button
                  onClick={detectLocation}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 border border-[#1D9E75] text-[#1D9E75] rounded-lg py-3 text-sm font-medium hover:bg-[#E1F5EE] transition-colors mb-3"
                >
                  <span>📍</span>
                  {loading ? "Detecting…" : "Allow location access"}
                </button>
              )}

              {lat && (
                <div className="flex items-center gap-2 text-sm text-[#1D9E75] bg-[#E1F5EE] border border-[#5DCAA5] rounded-lg px-3 py-2 mb-3">
                  <span>✓</span> Location detected
                </div>
              )}

              <p className="text-xs text-gray-400 mb-2">Or enter your city manually</p>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru, Mumbai..."
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]"
              />
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
              <button
                onClick={saveLocation}
                disabled={!city || loading}
                className="mt-4 w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors"
              >
                Continue
              </button>
            </div>
          )}

          {/* Step: Contacts */}
          {step === "contacts" && (
            <div>
              <h1 className="text-2xl font-bold text-[#2C2C2A] mb-1">Connect your contacts</h1>
              <p className="text-sm text-gray-500 mb-2">
                Phone numbers are hashed <strong>on your device</strong> — we never see names or raw numbers.
              </p>
              <div className="text-xs text-gray-400 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 mb-6">
                🔒 Privacy: names are never sent to our servers. Contact matching is done with one-way hashes only.
              </div>

              {contactsStatus === "done" ? (
                <div className="text-sm text-[#1D9E75] bg-[#E1F5EE] border border-[#5DCAA5] rounded-lg px-4 py-3 mb-4">
                  ✓ Contacts connected · <strong>{matchedCount}</strong> people from your contacts are on Cirqle
                </div>
              ) : (
                <>
                  {"contacts" in navigator ? (
                    <button
                      onClick={connectContacts}
                      disabled={contactsStatus === "loading"}
                      className="w-full flex items-center justify-center gap-2 bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors mb-3"
                    >
                      {contactsStatus === "loading" ? "Processing…" : "Connect your contacts"}
                    </button>
                  ) : (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-2">Upload a contacts CSV (Name, Phone per line)</p>
                      <button
                        onClick={() => fileRef.current?.click()}
                        disabled={contactsStatus === "loading"}
                        className="w-full border border-gray-200 rounded-lg py-3 text-sm text-gray-600 hover:border-[#1D9E75] hover:text-[#1D9E75] transition-colors"
                      >
                        {contactsStatus === "loading" ? "Processing…" : "Upload contacts CSV"}
                      </button>
                      <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSV} />
                    </div>
                  )}
                  {error && <p className="text-red-500 text-xs mt-1 mb-3">{error}</p>}
                </>
              )}

              <button
                onClick={() => router.push("/home")}
                className="w-full bg-[#1D9E75] text-white rounded-lg py-3 text-sm font-semibold hover:bg-[#178a64] transition-colors"
              >
                {contactsStatus === "done" ? "Find vendors near me →" : "Skip for now →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
