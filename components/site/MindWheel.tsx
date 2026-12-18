// The Making of a Mind, drawn: the graph around you, with the AI outside as the voice.
const parts: [string, number, number][] = [
  ["Memory", 300, 92],
  ["Understanding", 474, 200],
  ["Associations", 474, 380],
  ["Identity", 300, 488],
  ["Story", 126, 380],
  ["Intuition", 126, 200],
];

export default function MindWheel() {
  return (
    <svg
      viewBox="0 0 600 690"
      role="img"
      aria-label="Memory, understanding, associations, identity, story and intuition around you. The AI sits outside as the voice."
      className="mx-auto block w-full max-w-[460px]"
    >
      <circle cx="300" cy="290" r="270" fill="none" stroke="var(--rule)" strokeWidth="2" />
      {parts.map(([n, x, y]) => (
        <line key={n} x1="300" y1="290" x2={x} y2={y} stroke="var(--act)" strokeOpacity=".45" strokeWidth="1.5" />
      ))}
      <line x1="300" y1="522" x2="300" y2="614" stroke="var(--heart)" strokeWidth="2" strokeDasharray="5 5" />
      <circle cx="300" cy="290" r="54" fill="var(--hi)" />
      <text x="300" y="299" textAnchor="middle" fontSize="26" fontWeight="750" fill="var(--page)">
        You
      </text>
      {[...parts, ["Voice", 300, 646] as [string, number, number]].map(([n, x, y]) => (
        <g key={n}>
          <rect x={x - 90} y={y - 29} width="180" height="58" rx="18" fill="var(--panel)" stroke={n === "Voice" ? "var(--heart)" : "var(--act)"} strokeWidth="1.5" />
          <text x={x} y={y + 8} textAnchor="middle" fontSize="22" fontWeight="640" fill="var(--hi)">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
}
