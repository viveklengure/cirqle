import Link from "next/link";
import Logo from "@/components/Logo";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size={28} />
            <span className="text-lg font-semibold text-[#2C2C2A]">Cirqle</span>
          </div>
          <Link
            href="/onboarding"
            className="text-sm font-medium bg-[#1D9E75] text-white rounded-lg px-4 py-2 hover:bg-[#178a64] transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="flex items-center gap-3 mb-10">
          <Logo size={52} />
          <span className="text-5xl font-bold text-[#2C2C2A]">Cirqle</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-[#2C2C2A] max-w-2xl leading-tight">
          Find home services your network already trusts
        </h1>
        <p className="mt-5 text-gray-500 text-lg max-w-xl">
          Search vendors ranked by who your contacts have actually hired — no fake reviews, just real people you know.
        </p>
        <Link
          href="/onboarding"
          className="mt-10 bg-[#1D9E75] text-white rounded-xl px-8 py-4 text-base font-semibold hover:bg-[#178a64] transition-colors"
        >
          Get started →
        </Link>
        <p className="mt-3 text-xs text-gray-400">No account required — just your phone number</p>
      </main>

      {/* How it works */}
      <section className="bg-[#E1F5EE] px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-[#2C2C2A] mb-12">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Enter your phone number", desc: "Verify with a one-time code. No password. No email. Just your number." },
              { step: "2", title: "Share your contacts", desc: "Phone numbers are hashed on your device — we never see raw numbers or names." },
              { step: "3", title: "See who your network hired", desc: "Vendors are ranked by 1st and 2nd degree contacts who actually hired them, sorted by distance." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="bg-white rounded-xl border border-[#5DCAA5] p-6">
                <div className="w-8 h-8 rounded-full bg-[#1D9E75] text-white flex items-center justify-center text-sm font-bold mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-[#2C2C2A] mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        © 2024 Cirqle · Your contacts are hashed locally and never stored as names
      </footer>
    </div>
  );
}
