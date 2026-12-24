import { outOf100 } from "@/lib/jobScore";

/** The one picture of the score: out of every $100, what AI could do and what needs a person. */
export default function ReachBar({ score }: { score: number }) {
  const n = outOf100(score);
  return (
    <div>
      <div className="flex justify-between gap-4">
        <p><span className="display block text-4xl">${n}</span><span className="mt-1 block font-semibold">AI could do</span></p>
        <p className="text-right"><span className="display block text-4xl">${100 - n}</span><span className="mt-1 block font-semibold">Needs a person</span></p>
      </div>
      <div aria-hidden className="mt-3 flex h-5 gap-1 overflow-hidden rounded-full"><span className="bg-[#544AE9]" style={{ width: `${n}%` }} /><span className="flex-1 bg-[#17803D]" /></div>
    </div>
  );
}
