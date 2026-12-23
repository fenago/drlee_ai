import dns from "dns";
import http from "http";
import https from "https";
import net from "net";

// Opens a page a visitor typed in, from our server. It only ever connects to public addresses:
// the check runs on the exact address the connection uses, on every redirect, so nobody can use it to reach
// something private.
const blocked = new net.BlockList();
for (const [ip, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3]] as [string, number][]) blocked.addSubnet(ip, bits, "ipv4");

/** IPv6 is refused outright: public sites have IPv4 too, and it leaves fewer ways around the list. */
export const isPublic = (ip: string) => net.isIPv4(ip) && !blocked.check(ip, "ipv4");

const lookup: net.LookupFunction = (host, options, done) => {
  dns.lookup(host, { all: true, family: 4 }, (e, found) => {
    if (e) return done(e, "", 4);
    if (!found.length || found.some((a) => !isPublic(a.address))) return done(Object.assign(new Error("private address"), { code: "EPRIVATE" }), "", 4);
    if (options.all) return (done as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, found);
    done(null, found[0].address, 4);
  });
};

/** A typed address as a URL we're willing to open, or null. */
export function publicUrl(raw: string): URL | null {
  const text = raw.trim();
  if (!text || text.length > 500) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    const host = u.hostname;
    if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port) return null;
    if (host.startsWith("[") || net.isIP(host) || !/\.[a-z][a-z0-9-]+$/i.test(host) || /\.(local|localhost|internal|test|example|invalid|onion|arpa)$/i.test(host)) return null;
    u.hash = "";
    return u;
  } catch {
    return null;
  }
}

export type Page = { url: string; status: number; headers: http.IncomingHttpHeaders; body: string };

function once(u: URL, max: number, signal: AbortSignal): Promise<Page> {
  return new Promise((ok, fail) => {
    const req = (u.protocol === "https:" ? https : http).get(u, {
      lookup, signal, agent: false,
      headers: { "user-agent": "Mozilla/5.0 (compatible; DrLeeAppCheck/1.0; +https://drlee.ai/tools/app-check)", accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "accept-encoding": "identity" },
    }, (res) => {
      const parts: Buffer[] = [];
      let size = 0;
      const done = () => ok({ url: u.href, status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(parts).subarray(0, max).toString("utf8") });
      res.on("data", (c: Buffer) => {
        parts.push(c);
        size += c.length;
        if (size >= max) { done(); res.destroy(); }
      });
      res.on("end", done);
      res.on("error", fail);
    });
    req.on("error", fail);
  });
}

/** Opens a page and follows up to five redirects. Reads at most `max` bytes. */
export async function fetchPublic(start: URL, { max = 1_000_000, ms = 7000 } = {}): Promise<Page> {
  const signal = AbortSignal.timeout(ms);
  let u = start;
  for (let hop = 0; hop <= 5; hop++) {
    const page = await once(u, max, signal);
    const to = page.headers.location;
    if (page.status < 300 || page.status > 399 || !to) return page;
    const next = publicUrl(new URL(to, u).href);
    if (!next) throw Object.assign(new Error("bad redirect"), { code: "EPRIVATE" });
    u = next;
  }
  throw Object.assign(new Error("too many redirects"), { code: "ELOOP" });
}
