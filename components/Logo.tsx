export default function Logo({ size = 32 }: { size?: number }) {
  const r = size / 2;
  const dot = size * 0.09;
  // Triangle vertices
  const top = { x: r, y: size * 0.08 };
  const bl = { x: size * 0.1, y: size * 0.88 };
  const br = { x: size * 0.9, y: size * 0.88 };

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <line
        x1={top.x} y1={top.y}
        x2={bl.x} y2={bl.y}
        stroke="#1D9E75" strokeWidth={size * 0.07} strokeLinecap="round"
      />
      <line
        x1={top.x} y1={top.y}
        x2={br.x} y2={br.y}
        stroke="#1D9E75" strokeWidth={size * 0.07} strokeLinecap="round"
      />
      <line
        x1={bl.x} y1={bl.y}
        x2={br.x} y2={br.y}
        stroke="#1D9E75" strokeWidth={size * 0.07} strokeLinecap="round"
      />
      <circle cx={top.x} cy={top.y} r={dot * 1.5} fill="#1D9E75" />
      <circle cx={bl.x} cy={bl.y} r={dot * 1.5} fill="#1D9E75" />
      <circle cx={br.x} cy={br.y} r={dot * 1.5} fill="#1D9E75" />
    </svg>
  );
}
