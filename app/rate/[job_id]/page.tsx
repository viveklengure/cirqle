"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Logo from "@/components/Logo";

export default function RatePage() {
  const params = useParams();
  const job_id = params.job_id as string;

  const [vendorName, setVendorName] = useState("");
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alreadyRated, setAlreadyRated] = useState(false);

  useEffect(() => {
    fetch(`/api/jobs/rate?job_id=${job_id}`)
      .then((r) => r.json())
      .then((d) => {
        setVendorName(d.vendor_name ?? "Vendor");
        if (d.job?.status === "rated") setAlreadyRated(true);
      })
      .finally(() => setLoading(false));
  }, [job_id]);

  async function submit() {
    if (!rating) return;
    setSubmitting(true);
    await fetch("/api/jobs/rate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id, rating, review }),
    });
    setSubmitting(false);
    setSubmitted(true);
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#1D9E75] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f0faf6] to-gray-50 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm bg-white border border-gray-100 rounded-3xl p-8 text-center shadow-xl shadow-gray-100">
        <div className="flex justify-center mb-6">
          <Logo size={36} />
        </div>

        {submitted || alreadyRated ? (
          <>
            <div className="text-4xl mb-4">🙏</div>
            <h1 className="text-xl font-bold text-[#2C2C2A] mb-2">Thank you!</h1>
            <p className="text-sm text-gray-500">
              Your rating helps your network find trusted vendors.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-[#2C2C2A] mb-1">
              How was {vendorName}&apos;s work?
            </h1>

            {/* Star rating */}
            <div className="flex justify-center gap-3 mb-6">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className={`text-4xl transition-transform hover:scale-110 ${s <= rating ? "text-amber-400" : "text-gray-200"}`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Leave a comment (optional)"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none h-20 focus:outline-none focus:border-[#1D9E75] mb-4"
            />

            <button
              onClick={submit}
              disabled={!rating || submitting}
              className="w-full bg-[#1D9E75] text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-50 hover:bg-[#178a64] transition-colors mb-3"
            >
              {submitting ? "Saving…" : "Submit rating"}
            </button>

            <button
              onClick={() => setSubmitted(true)}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Skip
            </button>
          </>
        )}
      </div>
    </div>
  );
}
