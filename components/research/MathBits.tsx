// Colour-coded maths, the same colours everywhere in the Lab:
// the first weight (a, query) is blue, the second (b, key) is pink, the step size η is amber,
// the conserved balance C is violet, and pushes (gradients) keep the colour of the weight they push.
import type { ReactNode } from "react";

export const COLORS = { a: "#1fa9d6", b: "#e8459a", eta: "#d98a00", c: "#7466f0" };

const Tint = ({ c, children }: { c: string; children: ReactNode }) => (
  <span style={{ color: c }} className="font-semibold">
    {children}
  </span>
);
export const A = ({ children = "a" }: { children?: ReactNode }) => <Tint c={COLORS.a}>{children}</Tint>;
export const B = ({ children = "b" }: { children?: ReactNode }) => <Tint c={COLORS.b}>{children}</Tint>;
export const Eta = ({ children = "η" }: { children?: ReactNode }) => <Tint c={COLORS.eta}>{children}</Tint>;
export const C = ({ children = "C" }: { children?: ReactNode }) => <Tint c={COLORS.c}>{children}</Tint>;
export const Ga = () => <Tint c={COLORS.a}>g<sub>a</sub></Tint>;
export const Gb = () => <Tint c={COLORS.b}>g<sub>b</sub></Tint>;

/** One line of maths, set apart, with an optional plain-words reading underneath. */
export function Eq({ children, say }: { children: ReactNode; say?: ReactNode }) {
  return (
    <div className="my-4 rounded-2xl border border-line bg-paper px-4 py-3">
      <div className="overflow-x-auto whitespace-nowrap font-serif text-xl leading-relaxed">{children}</div>
      {say && <p className="mt-1 text-base text-mute">{say}</p>}
    </div>
  );
}

/** The colour key, shown once at the top of the worked examples. */
export function ColorKey() {
  const items: [string, string][] = [
    [COLORS.a, "first weight (a, the query)"],
    [COLORS.b, "second weight (b, the key)"],
    [COLORS.eta, "step size η (how big each learning step is)"],
    [COLORS.c, "the balance C that Noether says is kept"],
  ];
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-1 text-base">
      {items.map(([c, t]) => (
        <span key={t} className="inline-flex items-center gap-2">
          <i className="inline-block h-3 w-3 rounded-full" style={{ background: c }} aria-hidden />
          {t}
        </span>
      ))}
    </p>
  );
}
