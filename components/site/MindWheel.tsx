// The Making of a Mind, drawn: the graph around you, with the AI outside as the voice.
const parts: [string, number, number, string][] = [
  ["Memory", 300, 92, "#60a5fa"],
  ["Understanding", 474, 200, "#818cf8"],
  ["Associations", 474, 380, "#a78bfa"],
  ["Identity", 300, 488, "#34d399"],
  ["Story", 126, 380, "#2dd4bf"],
  ["Intuition", 126, 200, "#38bdf8"],
];

export default function MindWheel() {
  return (
    <svg viewBox="0 0 600 690" role="img" aria-label="Memory, understanding, associations, identity, story and intuition around you. The AI sits outside as the voice." className="mx-auto block w-full max-w-[460px]">
      <defs>
        <radialGradient id="mw">
          <stop offset="0" stopColor="#7c3aed" stopOpacity=".5" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mwy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="290" r="270" fill="url(#mw)" />
      <circle cx="300" cy="290" r="270" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="2" />
      {parts.map(([n, x, y, c], i) => (
        <g key={n}>
          <line x1="300" y1="290" x2={x} y2={y} stroke={c} strokeOpacity=".5" strokeWidth="2" />
          <circle r="5" fill={c} className="motion-reduce:hidden">
            <animateMotion dur="4s" begin={`${i * 0.65}s`} repeatCount="indefinite" path={`M${x} ${y}L300 290`} />
          </circle>
        </g>
      ))}
      <line x1="300" y1="522" x2="300" y2="614" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="5 5" />
      <circle cx="300" cy="290" r="56" fill="url(#mwy)" />
      <text x="300" y="299" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff">
        You
      </text>
      {[...parts, ["Voice", 300, 646, "#94a3b8"] as [string, number, number, string]].map(([n, x, y, c]) => (
        <g key={n}>
          <rect x={x - 90} y={y - 29} width="180" height="58" rx="29" fill="#0f172a" stroke={c} strokeWidth="2" />
          <text x={x} y={y + 8} textAnchor="middle" fontSize="22" fontWeight="600" fill="#fff">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
}
