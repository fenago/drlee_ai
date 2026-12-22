import { NextRequest, NextResponse } from "next/server";
import { fail, staffOnly } from "@/lib/adminAuth";
import { googlePass } from "@/lib/googlePass";

export const dynamic = "force-dynamic";

// Keeps Google connected without anyone signing in again. The site has its own Google identity, which can only
// look at Analytics. Its key stays here. Staff get a pass that lasts an hour and can only read.
export async function GET(req: NextRequest) {
  const me = await staffOnly(req);
  if (me instanceof NextResponse) return me;
  try {
    const pass = await googlePass("openid https://www.googleapis.com/auth/analytics.readonly");
    if (!pass) return NextResponse.json({ ready: false });
    return NextResponse.json({ ready: true, pass: pass.value, seconds: pass.seconds }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    // JSON.parse can quote the key back in its message, so only Google's own short answer is ever logged.
    console.error("google:", e instanceof Error && /^\d{3} /.test(e.message) ? e.message : "the saved key couldn't be used");
    return fail(502, "Google didn't accept the site's saved key. Check GOOGLE_SERVICE_ACCOUNT in Netlify.");
  }
}
