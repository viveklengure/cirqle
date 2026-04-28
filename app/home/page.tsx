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
  const [city, setCity] = useState("");
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [matchedCount, setMatchedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to get city from session via a quick profile call
    fetch("/api/contacts")
      .then((r) => r.json())
      .then((d) => { if (d.error === "Unauthorized") router.replace("/"); })
      .catch(() => {});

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

  function searchCategory(cat: VendorCategory) {
    router.push(`/search?category=${cat}`);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size={24} />
            <span className="text-base font-semibold text-[#2C2C2A]">Cirqle</span>
          </div>
          <div className="flex items-center gap-3">
            {city && (
              <span className="text-xs text-gray-500 bg-gray-100 rounded-full px-3 py-1">📍 {city}</span>
            )}
            <button
              onClick={() => { document.cookie = "cirqle_session=; Max-Age=0; path=/"; router.replace("/"); }}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Network summary */}
        {matchedCount !== null && (
          <div className="bg-[#E1F5EE] border border-[#5DCAA5] rounded-xl px-4 py-3 mb-8 text-sm text-[#1D9E75] font-medium">
            {matchedCount > 0
              ? `✓ ${matchedCount} people from your contacts are on Cirqle`
              : "Be the first in your network to try Cirqle — share the app with contacts to unlock trust rankings"}
          </div>
        )}

        {/* Category grid */}
        <section className="mb-12">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Browse by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {CATEGORIES.map(({ name: cat, icon }) => (
              <button
                key={cat}
                onClick={() => searchCategory(cat)}
                className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col items-center gap-2 hover:border-[#5DCAA5] hover:bg-[#E1F5EE] transition-colors group"
              >
                <span className="text-2xl">{icon}</span>
                <span className="text-xs font-medium text-[#2C2C2A] group-hover:text-[#1D9E75]">{cat}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Network feed */}
        <section>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
            Recently hired near you
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="bg-white border border-gray-100 rounded-xl h-14 animate-pulse" />)}
            </div>
          ) : feed.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-gray-400 text-sm">
              No recent activity in your network yet.
            </div>
          ) : (
            <div className="space-y-3">
              {feed.map((item, i) => {
                const name = getContactName(item.contact_phone_hash);
                return (
                  <button
                    key={i}
                    onClick={() => router.push(`/vendor/${item.vendor_id}`)}
                    className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center justify-between hover:border-[#5DCAA5] transition-colors text-left"
                  >
                    <div>
                      <span className="font-medium text-sm text-[#2C2C2A]">{item.vendor_name}</span>
                      <span className="text-xs text-gray-400 ml-2">{item.vendor_category}</span>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Hired by {name ?? "someone in your network"}
                        {item.distance_km != null && ` · ${item.distance_km} km away`}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">{timeAgo(item.hired_at)}</span>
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
