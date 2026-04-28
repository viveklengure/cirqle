"use client";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function SearchBar({ defaultValue = "", className = "" }: { defaultValue?: string; className?: string }) {
  const [q, setQ] = useState(defaultValue);
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form onSubmit={handleSubmit} className={`flex gap-2 ${className}`}>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search electrician, plumber, furniture..."
        className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-[#2C2C2A] placeholder:text-gray-400 focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]"
      />
      <button
        type="submit"
        className="bg-[#1D9E75] text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[#178a64] transition-colors"
      >
        Search
      </button>
    </form>
  );
}
