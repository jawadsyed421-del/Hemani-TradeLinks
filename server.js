/* Hemani Tradelinks — local server (for running on your own computer)
   Run:  node server.js     then open http://localhost:5500  and  /admin
   Settings come from a local .env file (never commit it). On Vercel this file is not used:
   Vercel serves the static files itself and runs api/[...path].js for /api/*. */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { handleApi, USE_SB, SB_URL } = require("./backend/api");

const ROOT = __dirname;
let PORT = 5500;
try {
  const m = fs.readFileSync(path.join(ROOT, ".env"), "utf8").match(/^\s*PORT\s*=\s*(\d+)/m);
  if (m) PORT = +m[1];
} catch (e) { /* no .env */ }
if (process.env.PORT) PORT = +process.env.PORT;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon",
};
const PUBLIC_FILES = new Set(["/index.html", "/styles.css", "/app.js", "/products.js", "/admin/admin.js", "/admin/admin.css"]);

function notFound(res) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("Not found"); }

function serveFile(res, rel, extraHeaders = {}) {
  const abs = path.resolve(ROOT, "." + rel);
  if (!abs.startsWith(ROOT + path.sep)) return notFound(res);
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return notFound(res);
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(abs).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size, "X-Content-Type-Options": "nosniff",
      "Cache-Control": rel.startsWith("/assets/") ? "public, max-age=86400" : "no-cache",
      ...extraHeaders,
    });
    fs.createReadStream(abs).pipe(res);
  });
}

http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch (e) { return notFound(res); }
  if (p.startsWith("/api/")) return handleApi(req, res);
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  if (p === "/admin" || p === "/admin/") {
    return serveFile(res, "/admin/index.html", { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store", "X-Frame-Options": "DENY" });
  }
  if (p === "/" || p === "/shop" || p === "/shop/" || /^\/shop\/[^/]+\/?$/.test(p)) p = "/index.html";
  if (PUBLIC_FILES.has(p)) return serveFile(res, p);
  if (/^\/assets\/[A-Za-z0-9_\-/.]+$/.test(p) && !p.includes("..") && TYPES[path.extname(p).toLowerCase()]) return serveFile(res, p);
  return notFound(res);
}).listen(PORT, () => {
  console.log(`Hemani Tradelinks running at http://localhost:${PORT}  (admin: /admin)`);
  console.log(USE_SB ? `Saving to Supabase (${SB_URL})` : "Saving to local files (Supabase not set in .env)");
});
