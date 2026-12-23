import JN from "@/public/books/bring-it-to-life/data/journey.js";

/** The path through Bring It to Life, from one neuron to a small language model. The chapters draw it from the same file. */
export default function Journey() {
  const colors = { "--jn-accent": "#F28C28", "--jn-text": "rgb(var(--ink))", "--jn-mute": "rgb(var(--mute))", "--jn-line": "rgb(var(--mute) / .5)" } as React.CSSProperties;
  return <div style={colors} dangerouslySetInnerHTML={{ __html: JN.html() }} />;
}
