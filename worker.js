// Vani worker: https://vani.paniaguai.workers.dev
// Fetches one public web page for the app (browsers block this because of CORS).
// Deploy: Cloudflare > Workers & Pages > Create > name it "vani" > paste this file > Deploy.
// Test:   https://vani.paniaguai.workers.dev/?whoami=1
const ALLOWED = ["https://easylandx.github.io", "http://localhost:8000", "http://127.0.0.1:8000"];
const MAX = 3 * 1024 * 1024;

const PRIVATE = /^(localhost|.*\.local|.*\.internal|\[.*\]|127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i;
const hits = new Map();
function tooMany(ip) { // speed bump only (in memory, per isolate)
  const now = Date.now(), r = (hits.get(ip) || []).filter(t => now - t < 600000);
  r.push(now); if (hits.size > 5000) hits.clear(); hits.set(ip, r);
  return r.length > 40;
}

export default {
  async fetch(req) {
    if (req.method === "GET" && new URL(req.url).searchParams.get("whoami") === "1") return Response.json({ ok: true, name: "vani" });
    const origin = req.headers.get("origin") || "";
    if (!ALLOWED.includes(origin)) return new Response("Forbidden", { status: 403 });
    const cors = { "access-control-allow-origin": origin, vary: "origin", "cache-control": "no-store" };
    const fail = (error, status) => Response.json({ error }, { status, headers: cors });
    if (req.method !== "GET") return fail("GET only", 405);
    if (tooMany(req.headers.get("cf-connecting-ip") || "?")) return fail("Too many tries. Wait 10 minutes.", 429);

    let url = new URL(req.url).searchParams.get("url") || "";
    try {
      let r;
      for (let hop = 0; hop < 6; hop++) { // follow redirects by hand so each hop is checked
        const u = new URL(url);
        if (!/^https?:$/.test(u.protocol) || PRIVATE.test(u.hostname) || u.port) return fail("That address is not allowed.", 400);
        r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(15000), headers: { "user-agent": "VaniBot/0.1 (+https://easylandx.github.io/vani/)", accept: "text/html" } });
        const to = r.headers.get("location");
        if (r.status < 300 || r.status > 399 || !to) break;
        url = new URL(to, u).href;
      }
      if (!r.ok) return fail("The site answered " + r.status, 502);
      const type = r.headers.get("content-type") || "";
      if (!type.includes("html")) return fail("That link is not a web page.", 415);
      const chunks = []; let size = 0;
      for await (const c of r.body) { size += c.length; if (size > MAX) return fail("That page is too big.", 413); chunks.push(c); }
      const bytes = await new Blob(chunks).arrayBuffer();
      const charset = /charset=["']?([\w-]+)/i.exec(type)?.[1] || /charset=["']?([\w-]+)/i.exec(new TextDecoder().decode(bytes.slice(0, 2048)))?.[1] || "utf-8";
      let html; try { html = new TextDecoder(charset).decode(bytes); } catch { html = new TextDecoder().decode(bytes); }
      return Response.json({ html, finalUrl: url }, { headers: cors });
    } catch {
      return fail("Could not reach that site.", 502);
    }
  }
};
