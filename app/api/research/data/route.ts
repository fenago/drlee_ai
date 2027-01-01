import { NextRequest, NextResponse } from "next/server";
import { asCaller } from "@/lib/adminAuth";
import results from "@/lib/research/results.json";

export const dynamic = "force-dynamic";

/** The Lab's measured results, for anyone signed in. */
export async function GET(req: NextRequest) {
  if (!/^Bearer \S+$/.test(req.headers.get("authorization") ?? "")) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const r = await asCaller(req, "my_site_role").catch((): null => null);
  if (!r?.ok) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  return NextResponse.json(results, { headers: { "Cache-Control": "private, max-age=600" } });
}
