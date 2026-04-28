export default function VendorAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sizeClass = { sm: "w-8 h-8 text-xs", md: "w-12 h-12 text-sm", lg: "w-20 h-20 text-xl" }[size];

  return (
    <div className={`${sizeClass} rounded-full bg-[#1D9E75] text-white flex items-center justify-center font-semibold shrink-0`}>
      {initials}
    </div>
  );
}
