import Link from "next/link";
import Logo from "@/components/Logo";

const STEPS = [
  {
    step: "01",
    title: "Verify your phone",
    desc: "One-time code — no password, no email, no account creation.",
    icon: "📱",
  },
  {
    step: "02",
    title: "Share your contacts",
    desc: "Phone numbers are hashed on your device. We never see names or raw numbers.",
    icon: "🔒",
  },
  {
    step: "03",
    title: "See who your network hired",
    desc: "Vendors ranked by 1st and 2nd degree contacts who actually paid for their work.",
    icon: "✓",
  },
];

const CATEGORIES = [
  { icon: "⚡", name: "Electrician" },
  { icon: "🔧", name: "Plumber" },
  { icon: "🪵", name: "Carpenter" },
  { icon: "❄️", name: "AC Repair" },
  { icon: "🎨", name: "Painter" },
  { icon: "🧹", name: "Deep Cleaning" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={26} />
            <span className="text-base font-semibold tracking-tight text-[#1a1a18]">Cirqle</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/vendor/register" className="text-sm text-gray-500 hover:text-[#1a1a18] transition-colors">
              For vendors
            </Link>
            <Link
              href="/onboarding"
              className="text-sm font-medium bg-[#1D9E75] text-white rounded-lg px-4 py-2 hover:bg-[#178a64] transition-colors shadow-sm"
            >
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1">
        <div className="relative overflow-hidden">
          {/* Subtle gradient background */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#f0faf6] via-white to-white pointer-events-none" />
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#1D9E75]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -top-16 -left-16 w-64 h-64 bg-[#1D9E75]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#E1F5EE] border border-[#5DCAA5]/40 text-[#1D9E75] text-xs font-medium rounded-full px-3.5 py-1.5 mb-8 animate-fade-in">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1D9E75] animate-pulse" />
              Trust-ranked home services
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold text-[#1a1a18] leading-[1.1] tracking-tight max-w-3xl mx-auto text-balance animate-fade-up">
              Find home services your{" "}
              <span className="text-[#1D9E75]">network already trusts</span>
            </h1>

            <p className="mt-6 text-gray-500 text-lg max-w-xl mx-auto leading-relaxed animate-fade-up-delay">
              Vendors ranked by who your contacts have actually hired — not paid reviews, not algorithms. Real trust, real people.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up-delay-2">
              <Link
                href="/onboarding"
                className="w-full sm:w-auto bg-[#1D9E75] text-white rounded-xl px-8 py-3.5 text-sm font-semibold hover:bg-[#178a64] transition-all shadow-lg shadow-[#1D9E75]/20 hover:shadow-[#1D9E75]/30 hover:-translate-y-0.5"
              >
                Find vendors near me →
              </Link>
              <Link
                href="/vendor/register"
                className="w-full sm:w-auto border border-gray-200 text-gray-600 rounded-xl px-8 py-3.5 text-sm font-medium hover:border-gray-300 hover:text-[#1a1a18] transition-colors"
              >
                Register as a vendor
              </Link>
            </div>
            <p className="mt-4 text-xs text-gray-400 animate-fade-up-delay-3">
              No account required · Just your phone number
            </p>

            {/* Category pills */}
            <div className="mt-16 flex flex-wrap justify-center gap-2 animate-fade-up-delay-3">
              {CATEGORIES.map(({ icon, name }) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1.5 bg-white border border-gray-100 rounded-full px-3.5 py-1.5 text-sm text-gray-600 shadow-sm"
                >
                  <span>{icon}</span> {name}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 bg-white border border-gray-100 rounded-full px-3.5 py-1.5 text-sm text-gray-400 shadow-sm">
                +4 more
              </span>
            </div>
          </div>
        </div>

        {/* How it works */}
        <section className="px-6 py-20 bg-gray-50 border-y border-gray-100">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-14">
              <p className="text-xs font-semibold text-[#1D9E75] uppercase tracking-widest mb-3">How it works</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1a1a18]">Up and running in 2 minutes</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {STEPS.map(({ step, title, desc, icon }) => (
                <div key={step} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-2xl">{icon}</span>
                    <span className="text-xs font-bold text-gray-200 tabular-nums">{step}</span>
                  </div>
                  <h3 className="font-semibold text-[#1a1a18] mb-2">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust section */}
        <section className="px-6 py-20">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-[#1D9E75] to-[#15876200] bg-[#1D9E75] rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#1D9E75] to-[#0e6e4f]" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              <div className="relative">
                <p className="text-white/70 text-sm font-medium uppercase tracking-widest mb-4">Privacy first</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 text-balance">
                  Your contacts stay on your device
                </h2>
                <p className="text-white/80 text-base max-w-lg mx-auto leading-relaxed mb-8">
                  We use one-way SHA-256 hashing in your browser. Raw phone numbers and names are never transmitted to our servers.
                </p>
                <Link
                  href="/onboarding"
                  className="inline-flex items-center bg-white text-[#1D9E75] rounded-xl px-7 py-3 text-sm font-semibold hover:bg-gray-50 transition-colors shadow-lg"
                >
                  Get started — it&apos;s free →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Logo size={18} />
            <span className="text-sm font-medium text-gray-600">Cirqle</span>
          </div>
          <p className="text-xs text-gray-400">© 2025 Cirqle · Contact data hashed locally, never stored as names</p>
        </div>
      </footer>
    </div>
  );
}
