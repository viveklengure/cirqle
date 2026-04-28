import { TrustDegree } from "@/types";

interface Props {
  degree: TrustDegree;
  contactName?: string | null;
  distanceKm?: number | null;
}

export default function TrustBadge({ degree, contactName, distanceKm }: Props) {
  const dist = distanceKm != null ? ` · ${distanceKm} km` : "";

  if (degree === 1) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-full px-2 py-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
        {contactName ? `${contactName} hired them${dist}` : `Your contact hired them${dist}`}
      </span>
    );
  }
  if (degree === 2) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1D9E75] bg-[#E1F5EE] border border-[#5DCAA5] rounded-full px-2 py-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#1D9E75] inline-block" />
        {`Someone in your network${dist}`}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 rounded-full px-2 py-0.5">
      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />
      {distanceKm != null ? `${distanceKm} km away` : "No connection"}
    </span>
  );
}
