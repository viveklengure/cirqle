"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Logo from "@/components/Logo";
import VendorAvatar from "@/components/VendorAvatar";
import StarRating from "@/components/StarRating";
import TrustBadge from "@/components/TrustBadge";
import { Vendor, TrustDegree } from "@/types";
import { getContactName } from "@/lib/contactNames";

interface HireEnriched {
  id: string;
  user_id: string;
  vendor_id: string;
  rating: number;
  review: string;
  created_at: string;
  is_contact: boolean;
  contact_phone_hash: string | null;
}

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

export default function VendorPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [allHires, setAllHires] = useState<HireEnriched[]>([]);
  const [contactHires, setContactHires] = useState<HireEnriched[]>([]);
  const [degree, setDegree] = useState(3);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Rating modal
  const [showModal, setShowModal] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [myReview, setMyReview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/vendor/${id}`)
      .then((r) => { if (!r.ok) { router.replace("/"); return null; } return r.json(); })
      .then((d) => {
        if (!d) return;
        setVendor(d.vendor);
        setAllHires(d.allHires ?? []);
        setContactHires(d.contactHires ?? []);
        setDegree(d.degree ?? 3);
        setDistanceKm(d.distance_km ?? null);
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  async function submitHireEvent() {
    setSubmitting(true);
    await fetch("/api/hire-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendor_id: id, rating: myRating, review: myReview }),
    });
    setSubmitting(false);
    setShowModal(false);
    // Refresh
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">← Back</button>
          <a href="/home" className="flex items-center gap-2">
            <Logo size={22} />
          </a>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-20 w-20 rounded-full bg-gray-100" />
            <div className="h-6 bg-gray-100 rounded w-1/3" />
            <div className="h-4 bg-gray-100 rounded w-1/4" />
          </div>
        ) : !vendor ? (
          <p className="text-gray-400">Vendor not found.</p>
        ) : (
          <>
            {/* Header */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-5 shadow-sm">
              <div className="flex gap-5 items-start">
                <VendorAvatar name={vendor.name} size="lg" />
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-[#1a1a18]">{vendor.name}</h1>
                  <p className="text-gray-400 text-sm mt-0.5">{vendor.category} · {vendor.city}</p>
                  {vendor.description && <p className="text-gray-500 text-sm mt-3 leading-relaxed">{vendor.description}</p>}
                  {vendor.phone && (
                    <p className="text-sm mt-1">
                      <a href={`tel:${vendor.phone}`} className="text-gray-400 hover:text-[#1D9E75] transition-colors">{vendor.phone}</a>
                    </p>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="mt-5 pt-5 border-t border-gray-100 flex flex-wrap gap-3 items-center">
                <TrustBadge degree={degree as TrustDegree} distanceKm={distanceKm} />
                <span className="text-xs text-gray-300">·</span>
                <div className="text-xs text-gray-500">
                  <span className="font-semibold text-[#1a1a18]">{contactHires.length}</span> network hire{contactHires.length !== 1 ? "s" : ""}
                </div>
                <span className="text-xs text-gray-300">·</span>
                <StarRating rating={vendor.avg_rating} />
                <span className="text-xs text-gray-400">({vendor.hire_count} total)</span>
              </div>

              {/* CTAs */}
              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setShowModal(true)}
                  className="bg-[#1D9E75] text-white rounded-xl px-5 py-2.5 text-sm font-semibold hover:bg-[#178a64] transition-all shadow-sm shadow-[#1D9E75]/20 hover:-translate-y-0.5"
                >
                  I hired them
                </button>
                <a
                  href={`tel:${vendor.phone}`}
                  className="border border-gray-200 text-gray-600 rounded-xl px-5 py-2.5 text-sm font-medium hover:border-[#1D9E75] hover:text-[#1D9E75] transition-colors"
                >
                  Request a quote
                </a>
              </div>
            </div>

            {/* Contact hires */}
            {contactHires.length > 0 && (
              <section className="mb-6">
                <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
                  Hired by your contacts
                </h2>
                <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
                  {contactHires.map((h) => {
                    const name = getContactName(h.contact_phone_hash);
                    return (
                      <div key={h.id} className="px-4 py-4 flex gap-3 items-start">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold shrink-0">
                          {name?.[0] ?? "?"}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-[#2C2C2A]">{name ?? "A contact"}</span>
                            <span className="text-xs text-gray-400">{timeAgo(h.created_at)}</span>
                          </div>
                          <StarRating rating={h.rating} />
                          {h.review && <p className="text-sm text-gray-500 mt-1">{h.review}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* All reviews */}
            {allHires.length > 0 && (
              <section>
                <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">All reviews</h2>
                <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
                  {allHires.map((h) => (
                    <div key={h.id} className="px-4 py-4">
                      <div className="flex items-center justify-between mb-1">
                        <StarRating rating={h.rating} />
                        <span className="text-xs text-gray-400">{timeAgo(h.created_at)}</span>
                      </div>
                      {h.review && <p className="text-sm text-gray-500">{h.review}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Rating modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-[#2C2C2A] mb-4">Rate your experience</h2>
            <div className="flex gap-2 mb-4">
              {[1,2,3,4,5].map((s) => (
                <button
                  key={s}
                  onClick={() => setMyRating(s)}
                  className={`text-2xl ${s <= myRating ? "text-amber-400" : "text-gray-200"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              value={myReview}
              onChange={(e) => setMyReview(e.target.value)}
              placeholder="Leave a review (optional)"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none h-24 focus:outline-none focus:border-[#1D9E75]"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-200 rounded-lg py-2.5 text-sm text-gray-500 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitHireEvent}
                disabled={!myRating || submitting}
                className="flex-1 bg-[#1D9E75] text-white rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? "Saving…" : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
