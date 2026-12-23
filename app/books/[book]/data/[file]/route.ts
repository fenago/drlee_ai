import { NextRequest } from "next/server";
import { memberFile, PASS } from "@/lib/bookAccess";
import { memberBooks } from "@/lib/memberBooks";
import { report } from "@/lib/report";

export const dynamic = "force-dynamic";

const types: Record<string, string> = { js: "text/javascript", json: "application/json", csv: "text/csv" };

// The scripts a paid chapter runs, and the data those scripts load from beside them. They need a real address
// here rather than an expiring link, because they find their data by it. Free files are in public/ and never reach this.
export async function GET(req: NextRequest, { params }: { params: { book: string; file: string } }) {
  const b = Object.values(memberBooks).find((x) => x.book === params.book);
  const type = types[params.file.match(/^[\w-]+\.(js|json|csv)$/)?.[1] ?? ""];
  const token = req.cookies.get(PASS)?.value;
  const none = new Response("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });
  if (!b || !type || !token) return none;
  try {
    const text = await memberFile(token, b, `data/${params.file}`);
    return text === null ? none : new Response(text, { headers: { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "private, no-store" } });
  } catch (e) {
    await report("book data", e);
    return new Response("Please try again in a minute.", { status: 502, headers: { "Cache-Control": "private, no-store" } });
  }
}
