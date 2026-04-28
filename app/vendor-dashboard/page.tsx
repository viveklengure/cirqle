"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { Job, JobStatus } from "@/types";

interface VendorStats { total_jobs: number; avg_rating: number; jobs_this_month: number; total_earned: number; }

const STATUS_LABELS: Record<JobStatus, string> = {
  created: "New job",
  arrived: "Arrived",
  otp_verified: "In progress",
  completed: "Awaiting rating",
  rated: "Complete",
};

const STATUS_COLOR: Record<JobStatus, string> = {
  created: "bg-gray-100 text-gray-600",
  arrived: "bg-blue-50 text-blue-600",
  otp_verified: "bg-yellow-50 text-yellow-700",
  completed: "bg-purple-50 text-purple-600",
  rated: "bg-green-50 text-[#1D9E75]",
};

function maskPhone(hash: string) {
  return `XXXXX-${hash.slice(0, 2)}-${hash.slice(2, 6)}`;
}

export default function VendorDashboard() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<VendorStats>({ total_jobs: 0, avg_rating: 0, jobs_this_month: 0, total_earned: 0 });
  const [newPhone, setNewPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [otpInput, setOtpInput] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState<Record<string, string>>({});

  const fetchJobs = useCallback(async () => {
    const res = await fetch("/api/jobs/list");
    if (!res.ok) { router.replace("/"); return; }
    const data = await res.json();
    setJobs(data.jobs ?? []);
    // Compute stats
    const allJobs: Job[] = data.jobs ?? [];
    const done = allJobs.filter((j) => j.status === "rated" || j.status === "completed");
    const rated = allJobs.filter((j) => j.status === "rated" && j.rating);
    const now = new Date();
    const thisMonth = done.filter((j) => new Date(j.created_at).getMonth() === now.getMonth()).length;
    setStats({
      total_jobs: done.length,
      avg_rating: rated.length ? parseFloat((rated.reduce((s, j) => s + (j.rating ?? 0), 0) / rated.length).toFixed(1)) : 0,
      jobs_this_month: thisMonth,
      total_earned: done.reduce((s, j) => s + (j.amount ?? 0), 0),
    });
    setLoading(false);
  }, [router]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  async function action(path: string, body: object, jobId: string) {
    setActionLoading(jobId);
    await fetch(`/api/jobs/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    await fetchJobs();
    setActionLoading(null);
  }

  async function createJob() {
    if (!newPhone.trim()) return;
    setActionLoading("new");
    const res = await fetch("/api/jobs/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customer_phone: newPhone }) });
    const data = await res.json();
    if (data.error) { alert(data.error); } else { setNewPhone(""); }
    await fetchJobs();
    setActionLoading(null);
  }

  async function requestPayment(jobId: string) {
    const amount = parseFloat(payAmount[jobId] ?? "0");
    if (!amount) return;
    setActionLoading(jobId + "_pay");
    await fetch("/api/payments/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job_id: jobId, amount }) });
    await fetchJobs();
    setActionLoading(null);
  }

  const activeJobs = jobs.filter((j) => j.status !== "rated");
  const pastJobs = jobs.filter((j) => j.status === "rated").slice(0, 20);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={22} />
            <span className="font-semibold tracking-tight text-[#1a1a18]">Vendor Dashboard</span>
          </div>
          <button onClick={() => { document.cookie = "cirqle_session=; Max-Age=0; path=/"; router.replace("/"); }} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">Sign out</button>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Total Jobs", value: stats.total_jobs },
            { label: "Avg Rating", value: stats.avg_rating > 0 ? `${stats.avg_rating} ★` : "—" },
            { label: "This Month", value: stats.jobs_this_month },
            { label: "Total Earned", value: stats.total_earned > 0 ? `₹${stats.total_earned}` : "₹0" },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-2xl p-4 text-center shadow-sm">
              <p className="text-2xl font-bold text-[#1a1a18]">{value}</p>
              <p className="text-xs text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* New job */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-6 shadow-sm">
          <h2 className="font-semibold text-[#2C2C2A] mb-3">New Job</h2>
          <div className="flex gap-2">
            <div className="flex flex-1 border border-gray-200 rounded-lg overflow-hidden">
              <span className="px-3 py-3 bg-gray-50 text-sm text-gray-500 border-r border-gray-200">+91</span>
              <input
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="Customer mobile number"
                className="flex-1 px-3 py-3 text-sm focus:outline-none"
              />
            </div>
            <button
              onClick={createJob}
              disabled={newPhone.length < 10 || actionLoading === "new"}
              className="bg-[#1D9E75] text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 hover:bg-[#178a64] transition-colors"
            >
              {actionLoading === "new" ? "..." : "Add"}
            </button>
          </div>
        </div>

        {/* Active jobs */}
        <section className="mb-8">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Active Jobs</h2>
          {loading ? (
            <div className="space-y-3">{[1,2].map((i) => <div key={i} className="h-24 bg-white border border-gray-100 rounded-xl animate-pulse" />)}</div>
          ) : activeJobs.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center shadow-sm">
              <p className="text-2xl mb-2">📋</p>
              <p className="text-sm font-medium text-gray-500">No active jobs</p>
              <p className="text-xs text-gray-400 mt-1">Add a customer&apos;s phone number above to create one</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeJobs.map((job) => (
                <div key={job.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-gray-400">{maskPhone(job.customer_phone_hash)}</p>
                      <span className={`text-xs font-medium rounded-full px-2 py-0.5 mt-1 inline-block ${STATUS_COLOR[job.status]}`}>
                        {STATUS_LABELS[job.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{new Date(job.created_at).toLocaleDateString("en-IN")}</p>
                  </div>

                  {/* Action buttons per status */}
                  <div className="flex flex-wrap gap-2">
                    {job.status === "created" && (
                      <button onClick={() => action("arrived", { job_id: job.id, lat: null, lng: null }, job.id)}
                        disabled={actionLoading === job.id}
                        className="bg-blue-500 text-white rounded-lg px-4 py-2 text-xs font-medium hover:bg-blue-600">
                        {actionLoading === job.id ? "..." : "Mark Arrived ✓"}
                      </button>
                    )}
                    {job.status === "arrived" && (
                      <div className="flex gap-2 w-full">
                        {job.otp_code && (
                          <div className="text-xs bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 font-mono text-blue-700">
                            OTP: <strong>{job.otp_code}</strong>
                          </div>
                        )}
                        <input
                          value={otpInput[job.id] ?? ""}
                          onChange={(e) => setOtpInput((p) => ({ ...p, [job.id]: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                          placeholder="Customer OTP"
                          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-28 text-center tracking-widest focus:outline-none focus:border-[#1D9E75]"
                        />
                        <button
                          onClick={() => action("verify-otp", { job_id: job.id, otp: otpInput[job.id] }, job.id)}
                          disabled={!(otpInput[job.id]?.length === 4) || actionLoading === job.id}
                          className="bg-[#1D9E75] text-white rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-50">
                          {actionLoading === job.id ? "..." : "Confirm"}
                        </button>
                      </div>
                    )}
                    {job.status === "otp_verified" && (
                      <button onClick={() => action("complete", { job_id: job.id }, job.id)}
                        disabled={actionLoading === job.id}
                        className="bg-[#1D9E75] text-white rounded-lg px-4 py-2 text-xs font-medium hover:bg-[#178a64]">
                        {actionLoading === job.id ? "..." : "Mark Complete ✓"}
                      </button>
                    )}
                    {job.status === "completed" && job.payment_status === "unpaid" && (
                      <div className="flex gap-2 w-full">
                        <input
                          value={payAmount[job.id] ?? ""}
                          onChange={(e) => setPayAmount((p) => ({ ...p, [job.id]: e.target.value }))}
                          placeholder="Amount (₹)"
                          type="number"
                          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-28 focus:outline-none focus:border-[#1D9E75]"
                        />
                        <button
                          onClick={() => requestPayment(job.id)}
                          disabled={!payAmount[job.id] || actionLoading === job.id + "_pay"}
                          className="border border-[#1D9E75] text-[#1D9E75] rounded-lg px-4 py-2 text-xs font-medium hover:bg-[#E1F5EE] disabled:opacity-50">
                          Request Payment
                        </button>
                        <span className="text-xs text-gray-400 self-center">Rating SMS sent to customer</span>
                      </div>
                    )}
                    {job.status === "completed" && job.payment_status === "requested" && (
                      <span className="text-xs text-purple-600 bg-purple-50 rounded-full px-3 py-1">Payment requested · Awaiting rating</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Past jobs */}
        {pastJobs.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Past Jobs</h2>
            <div className="bg-white border border-gray-100 rounded-2xl divide-y divide-gray-50 shadow-sm">
              {pastJobs.map((job) => (
                <div key={job.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">{maskPhone(job.customer_phone_hash)}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{new Date(job.created_at).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    {job.rating && <span className="text-sm text-amber-500">{"★".repeat(job.rating)}</span>}
                    {job.amount && <span className="text-sm font-medium text-[#2C2C2A]">₹{job.amount}</span>}
                    <span className={`text-xs rounded-full px-2 py-0.5 ${job.payment_status === "paid" ? "bg-green-50 text-[#1D9E75]" : "bg-gray-50 text-gray-400"}`}>
                      {job.payment_status === "paid" ? "Paid" : "Cash"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
