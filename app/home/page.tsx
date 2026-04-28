"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { VendorCategory } from "@/types";
import { getContactName } from "@/lib/contactNames";

const CATEGORIES: { name: VendorCategory; icon: string }[] = [
  { name: "Electrician", icon: "⚡" },
  { name: "Plumber", icon: "🔧" },
  { name: "Carpenter", icon: "🪵" },
  { name: "AC Repair", icon: "❄️" },
  { name: "Painter", icon: "🎨" },
  { name: "Landscaper", icon: "🌿" },
  { name: "Handyman", icon: "🔨" },
  { name: "Deep Cleaning", icon: "🧹" },
  { name: "Pest Control", icon: "🐛" },
  { name: "Furniture Assembly", icon: "🛋️" },
];

interface FeedItem {
  vendor_id: string;
  vendor_name: string;
  vendor_category: string;
  contact_phone_hash: string | null;
  hired_at: string;
  distance_km: number | null;
}

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

export default function HomePage() {
  const router = useRouter();
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [matchedCount, setMatchedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/contacts")
      .then((r) => {
        if (!r.ok) { router.replace("/"); return null; }
        return r.json();
      })
      .then((d) => d && setMatchedCount(d.matched));

    fetch("/api/network-feed")
      .then((r) => r.json())
      .then((d) => setFeed(d.feed ?? []))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={24} />
            <span className="text-base font-semibold tracking-tight text-[#1a1a18]">Cirqle</span>
          </div>
          <button
            onClick={() => { document.cookie = "cirqle_session=; Max-Age=0; path=/"; router.replace("/"); }}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Network banner */}
        {matchedCount !== null && (
          <div className={`rounded-2xl px-5 py-4 mb-8 flex items-center gap-3 ${
            matchedCount > 0
              ? "bg-[#E1F5EE] border border-[#5DCAA5]/40"
              : "bg-gray-100 border border-gray-200"
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm ${
              matchedCount > 0 ? "bg-[#1D9E75] text-white" : "bg-gray-300 text-white"
            }`}>
              {matchedCount > 0 ? "✓" : "!"}
            </div>
            <p className={`text-sm font-medium ${matchedCount > 0 ? "text-[#1D9E75]" : "text-gray-500"}`}>
              {matchedCount > 0
                ? `${matchedCount} people from your contacts are on Cirqle`
                : "Share Cirqle with your contacts to unlock trust-ranked results"}
            </p>
          </div>
        )}

        {/* Category grid */}
        <section className="mb-12">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Browse by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {CATEGORIES.map(({ name: cat, icon }) => (
              <button
                key={cat}
                onClick={() => router.push(`/search?category=${cat}`)}
                className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col items-center gap-2.5 hover:border-[#5DCAA5] hover:bg-[#f5fcf9] hover:shadow-sm transition-all group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{icon}</span>
                <span className="text-xs font-medium text-gray-600 group-hover:text-[#1D9E75] transition-colors text-center">{cat}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Network feed */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Recently hired near you</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-2xl h-16 animate-pulse" />
              ))}
            </div>
          ) : feed.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
              <p className="text-2xl mb-2">🔍</p>
              <p className="text-sm font-medium text-gray-500">No recent activity in your network yet</p>
              <p className="text-xs text-gray-400 mt-1">Browse categories above to find vendors</p>
            </div>
          ) : (
            <div className="space-y-2">
              {feed.map((item, i) => {
                const name = getContactName(item.contact_phone_hash);
                return (
                  <button
                    key={i}
                    onClick={() => router.push(`/vendor/${item.vendor_id}`)}
                    className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 flex items-center justify-between hover:border-[#5DCAA5] hover:shadow-sm transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#E1F5EE] text-[#1D9E75] flex items-center justify-center text-xs font-bold shrink-0">
                        {item.vendor_name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1a1a18] group-hover:text-[#1D9E75] transition-colors">
                          {item.vendor_name}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {item.vendor_category} · Hired by {name ?? "someone in your network"}
                          {item.distance_km != null && ` · ${item.distance_km} km away`}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-300 shrink-0 ml-4">{timeAgo(item.hired_at)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
