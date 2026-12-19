// The Making of a Mind, drawn: the graph around you, with the AI outside as the voice.
const parts: [string, number, number, string][] = [
  ["Memory", 300, 92, "#FFFFFF"],
  ["Understanding", 474, 200, "#FFFFFF"],
  ["Associations", 474, 380, "#FFFFFF"],
  ["Identity", 300, 488, "#FFFFFF"],
  ["Story", 126, 380, "#FFFFFF"],
  ["Intuition", 126, 200, "#FFFFFF"],
];

export default function MindWheel() {
  return (
    <svg viewBox="0 0 600 690" role="img" aria-label="Memory, understanding, associations, identity, story and intuition around you. The AI sits outside as the voice." className="mx-auto block w-full max-w-[460px]">
      <circle cx="300" cy="290" r="270" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      {parts.map(([n, x, y, c], i) => (
        <g key={n}>
          <line x1="300" y1="290" x2={x} y2={y} stroke={c} strokeOpacity=".5" strokeWidth="2" />
          <circle r="5" fill={c} className="motion-reduce:hidden">
            <animateMotion dur="4s" begin={`-${i * 0.65}s`} repeatCount="indefinite" path={`M${x} ${y}L300 290`} />
          </circle>
        </g>
      ))}
      <line x1="300" y1="522" x2="300" y2="614" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="5 5" />
      <circle cx="300" cy="290" r="56" fill="#FF5CAD" />
      <text x="300" y="299" textAnchor="middle" fontSize="26" fontWeight="800" fill="#0D1117">
        You
      </text>
      {[...parts, ["Voice", 300, 646, "#FFFFFF"] as [string, number, number, string]].map(([n, x, y, c]) => (
        <g key={n}>
          <rect x={x - 90} y={y - 29} width="180" height="58" rx="29" fill={n === "Voice" ? "#61D8FE" : "#FFFFFF"} stroke={c} strokeWidth="2" />
          <text x={x} y={y + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill="#0D1117">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
}
