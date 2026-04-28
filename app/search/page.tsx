"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/Logo";
import TrustBadge from "@/components/TrustBadge";
import StarRating from "@/components/StarRating";
import VendorAvatar from "@/components/VendorAvatar";
import VendorCardSkeleton from "@/components/VendorCardSkeleton";
import { VendorWithTrust, TrustDegree } from "@/types";
import { getContactName } from "@/lib/contactNames";

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function VendorCard({ vendor, onClick }: { vendor: VendorWithTrust; onClick: () => void }) {
  const accentColor =
    vendor.degree === 1 ? "border-l-blue-400" : vendor.degree === 2 ? "border-l-[#1D9E75]" : "border-l-transparent";
  const contactName = vendor.degree === 1 ? getContactName(vendor.matched_user_id) : null;

  return (
    <button
      onClick={onClick}
      className={`w-full bg-white border border-gray-100 border-l-4 ${accentColor} rounded-2xl p-4 flex gap-3.5 hover:shadow-md hover:-translate-y-0.5 transition-all text-left group`}
    >
      <VendorAvatar name={vendor.name} />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-sm text-[#1a1a18] group-hover:text-[#1D9E75] transition-colors">{vendor.name}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{vendor.category} · {vendor.city}</p>
          </div>
          <StarRating rating={vendor.avg_rating} />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <TrustBadge
            degree={vendor.degree as TrustDegree}
            contactName={contactName}
            distanceKm={vendor.distance_km}
          />
          {vendor.hired_at && vendor.degree <= 2 && (
            <span className="text-xs text-gray-400">{timeAgo(vendor.hired_at)}</span>
          )}
          <span className="text-xs text-gray-300">·</span>
          <span className="text-xs text-gray-400">{vendor.hire_count} hire{vendor.hire_count !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </button>
  );
}

function SearchResults() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "";
  const q = searchParams.get("q") ?? "";
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  const [vendors, setVendors] = useState<VendorWithTrust[]>([]);
  const [loading, setLoading] = useState(true);
  const title = category || q || "all vendors";

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    if (lat) params.set("lat", lat);
    if (lng) params.set("lng", lng);

    fetch(`/api/search?${params}`)
      .then((r) => { if (!r.ok) { router.replace("/"); return null; } return r.json(); })
      .then((d) => d && setVendors(d.vendors ?? []))
      .finally(() => setLoading(false));
  }, [category, q, lat, lng, router]);

  const first = vendors.filter((v) => v.degree === 1);
  const second = vendors.filter((v) => v.degree === 2);
  const others = vendors.filter((v) => v.degree === 3);
  const networkCount = first.length + second.length;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <a href="/home" className="flex items-center gap-2 shrink-0">
            <Logo size={22} />
            <span className="text-base font-semibold tracking-tight text-[#1a1a18] hidden sm:block">Cirqle</span>
          </a>
          <div className="flex-1" />
          <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">← Back</button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {!loading && networkCount > 0 && (
          <div className="mb-6 bg-[#E1F5EE] border border-[#5DCAA5] rounded-xl px-4 py-3 text-sm text-[#1D9E75] font-medium">
            ✓ {networkCount} vendor{networkCount !== 1 ? "s" : ""} hired by people you know
          </div>
        )}

        <h1 className="text-lg font-semibold text-[#2C2C2A] mb-6 capitalize">
          Results for &ldquo;{title}&rdquo;
        </h1>

        {loading ? (
          <div className="space-y-3">{[1,2,3,4,5].map((i) => <VendorCardSkeleton key={i} />)}</div>
        ) : vendors.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
            <p className="text-3xl mb-3">🔍</p>
            <p className="font-semibold text-gray-700 mb-1">No vendors found nearby</p>
            <p className="text-sm text-gray-400">Share Cirqle with your contacts to unlock trust-ranked results</p>
          </div>
        ) : (
          <div className="space-y-8">
            {first.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  Hired by your contacts
                </h2>
                <div className="space-y-3">
                  {first.map((v) => <VendorCard key={v.id} vendor={v} onClick={() => router.push(`/vendor/${v.id}`)} />)}
                </div>
              </section>
            )}
            {second.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold text-[#1D9E75] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#1D9E75]" />
                  Hired by your extended network
                </h2>
                <div className="space-y-3">
                  {second.map((v) => <VendorCard key={v.id} vendor={v} onClick={() => router.push(`/vendor/${v.id}`)} />)}
                </div>
              </section>
            )}
            {others.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-gray-300" />
                  Others nearby
                </h2>
                <div className="space-y-3">
                  {others.map((v) => <VendorCard key={v.id} vendor={v} onClick={() => router.push(`/vendor/${v.id}`)} />)}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return <Suspense><SearchResults /></Suspense>;
}
