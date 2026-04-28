const COLORS = [
  ["bg-violet-100 text-violet-700", "bg-violet-500"],
  ["bg-blue-100 text-blue-700", "bg-blue-500"],
  ["bg-amber-100 text-amber-700", "bg-amber-500"],
  ["bg-rose-100 text-rose-700", "bg-rose-500"],
  ["bg-[#E1F5EE] text-[#1D9E75]", "bg-[#1D9E75]"],
  ["bg-indigo-100 text-indigo-700", "bg-indigo-500"],
];

function colorFor(name: string) {
  const idx = name.charCodeAt(0) % COLORS.length;
  return COLORS[idx][0];
}

export default function VendorAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sizeClass = { sm: "w-8 h-8 text-xs", md: "w-11 h-11 text-sm", lg: "w-20 h-20 text-xl" }[size];

  return (
    <div className={`${sizeClass} ${colorFor(name)} rounded-full flex items-center justify-center font-bold shrink-0`}>
      {initials}
    </div>
  );
}
