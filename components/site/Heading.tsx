import { ReactNode } from "react";

const pills = {
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
};

/** The site's section header: small pill, big line, last words in the gradient. */
export default function Heading({
  pill,
  color = "blue",
  title,
  accent,
  children,
  as: Tag = "h2",
}: {
  pill: string;
  color?: keyof typeof pills;
  title: string;
  accent: string;
  children?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="text-center mb-12 max-w-3xl mx-auto">
      <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-6 ${pills[color]}`}>{pill}</span>
      <Tag className={`${Tag === "h1" ? "text-4xl md:text-6xl" : "text-4xl md:text-5xl"} font-bold tracking-tight text-slate-900 dark:text-white mb-6`}>
        {title}{" "}
        <span
          className={`bg-gradient-to-r bg-clip-text text-transparent ${
            color === "amber" ? "from-amber-500 to-orange-500" : "from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400"
          }`}
        >
          {accent}
        </span>
      </Tag>
      {children && <p className="text-lg md:text-xl text-slate-600 dark:text-white/60">{children}</p>}
    </div>
  );
}
