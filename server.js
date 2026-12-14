/* Hemani Tradelinks — website + admin server (no extra packages needed)
   Run:  node server.js        then open http://localhost:5500  and  /admin
   Login details are read from the .env file next to this file (never commit it). */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const CATALOG = path.join(ROOT, "data", "catalog.json");
const BACKUPS = path.join(ROOT, "data", "backups");
const UPLOADS = path.join(ROOT, "assets", "products");

/* ---------- settings from .env ---------- */
function loadEnv() {
  const env = {};
  try {
    for (const line of fs.readFileSync(path.join(ROOT, ".env"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch (e) { /* no .env */ }
  return { ...env, ...process.env };
}
const ENV = loadEnv();
const PORT = +(ENV.PORT || 5500);
const ADMIN_USER = ENV.ADMIN_USER || "";
const ADMIN_PASS = ENV.ADMIN_PASS || "";
if (!ADMIN_USER || !ADMIN_PASS) console.warn("WARNING: ADMIN_USER / ADMIN_PASS missing in .env — admin login is disabled.");

/* ---------- sessions & login limits ---------- */
const SESSION_HOURS = 12;
const sessions = new Map(); // token -> expiry ms
const attempts = new Map(); // ip -> { n, until }

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

function cookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((c) => {
    const i = c.indexOf("=");
    if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim());
  });
  return out;
}
function isAuthed(req) {
  const tok = cookies(req).hsid;
  const exp = tok && sessions.get(tok);
  if (!exp) return false;
  if (exp < Date.now()) { sessions.delete(tok); return false; }
  return true;
}
const ipOf = (req) => (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();

/* ---------- helpers ---------- */
function send(res, code, body, headers = {}) {
  const isObj = typeof body === "object" && !Buffer.isBuffer(body);
  res.writeHead(code, {
    "Content-Type": isObj ? "application/json; charset=utf-8" : "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  res.end(isObj ? JSON.stringify(body) : body);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error("Too large"), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
      catch (e) { reject(Object.assign(new Error("Bad JSON"), { code: 400 })); }
    });
    req.on("error", reject);
  });
}
function sameOrigin(req) {
  const o = req.headers.origin;
  return !o || o === `http://${req.headers.host}` || o === `https://${req.headers.host}`;
}

/* ---------- catalog validation ---------- */
const str = (v, max) => typeof v === "string" && v.length <= max;
const imgOk = (v) => v === "" || (str(v, 200) && /^assets\/[A-Za-z0-9_\-/]+\.(jpg|jpeg|png|webp)$/.test(v) && !v.includes(".."));
const idOk = (v) => str(v, 60) && /^[a-z0-9_-]+$/.test(v);
const names = (n) => n && ["en", "hi", "gu"].every((l) => str(n[l], 200)) && n.en.trim() !== "";

function validCatalog(c) {
  if (!c || !Array.isArray(c.sections) || !Array.isArray(c.products)) return "Catalog must have sections and products.";
  if (c.sections.length > 100 || c.products.length > 3000) return "Too many entries.";
  const secIds = new Set();
  for (const s of c.sections) {
    if (!idOk(s.id) || secIds.has(s.id)) return `Bad or repeated section id: ${s.id}`;
    if (!imgOk(s.img) || !names(s.name)) return `Section "${s.id}" has a bad name or photo.`;
    secIds.add(s.id);
  }
  const ids = new Set();
  for (const p of c.products) {
    if (!idOk(p.id) || ids.has(p.id)) return `Bad or repeated product id: ${p.id}`;
    ids.add(p.id);
    if (!secIds.has(p.cat)) return `Product "${p.name && p.name.en}" is in a section that doesn't exist.`;
    if (!names(p.name)) return `Product "${p.id}" needs an English name.`;
    if (!str(p.emoji || "", 16)) return `Product "${p.id}" has a bad icon.`;
    if (!Array.isArray(p.options) || !p.options.length || p.options.length > 30) return `"${p.name.en}" needs at least one size/type.`;
    for (const o of p.options) {
      if (!str(o.label, 80) || !o.label.trim()) return `"${p.name.en}" has a size/type with no name.`;
      if (!(o.price === null || (typeof o.price === "number" && isFinite(o.price) && o.price >= 0 && o.price < 1e7))) return `"${p.name.en} – ${o.label}" has a bad price.`;
      if (!str(o.unit, 20) || !/^[a-z]+$/.test(o.unit)) return `"${p.name.en} – ${o.label}" has a bad unit.`;
      if (!(typeof o.step === "number" && o.step > 0 && o.step <= 1000)) return `"${p.name.en} – ${o.label}" has a bad step.`;
      if (!imgOk(o.img)) return `"${p.name.en} – ${o.label}" has a bad photo path.`;
    }
  }
  return null;
}

function saveCatalog(c) {
  fs.mkdirSync(BACKUPS, { recursive: true });
  if (fs.existsSync(CATALOG)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    fs.copyFileSync(CATALOG, path.join(BACKUPS, `catalog-${stamp}.json`));
    const old = fs.readdirSync(BACKUPS).filter((f) => f.endsWith(".json")).sort();
    old.slice(0, Math.max(0, old.length - 50)).forEach((f) => fs.unlinkSync(path.join(BACKUPS, f)));
  }
  const clean = {
    updatedAt: new Date().toISOString(),
    sections: c.sections.map((s) => ({ id: s.id, img: s.img, name: { en: s.name.en, hi: s.name.hi, gu: s.name.gu } })),
    products: c.products.map((p) => ({
      id: p.id, cat: p.cat, emoji: p.emoji || "", name: { en: p.name.en, hi: p.name.hi, gu: p.name.gu },
      options: p.options.map((o) => ({ label: o.label, price: o.price, unit: o.unit, step: o.step, img: o.img })),
    })),
  };
  const tmp = CATALOG + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(clean, null, 1));
  fs.renameSync(tmp, CATALOG);
  return clean;
}

/* ---------- static files (allow-list) ---------- */
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon",
};
const PUBLIC_FILES = new Set(["/index.html", "/styles.css", "/app.js", "/products.js", "/data/catalog.json"]);

function serveFile(res, rel, extraHeaders = {}) {
  const abs = path.resolve(ROOT, "." + rel);
  if (!abs.startsWith(ROOT + path.sep)) return send(res, 404, "Not found");
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, "Not found");
    const type = TYPES[path.extname(abs).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type, "Content-Length": st.size, "X-Content-Type-Options": "nosniff",
      "Cache-Control": rel.startsWith("/assets/") ? "public, max-age=86400" : "no-cache",
      ...extraHeaders,
    });
    fs.createReadStream(abs).pipe(res);
  });
}

/* ---------- routes ---------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let p = decodeURIComponent(url.pathname);
  try {
    // Admin page (only reachable by typing /admin)
    if (p === "/admin" || p === "/admin/") {
      return serveFile(res, "/admin/index.html", { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store", "X-Frame-Options": "DENY" });
    }
    if (p === "/admin/admin.js" || p === "/admin/admin.css") {
      return serveFile(res, p, { "X-Robots-Tag": "noindex, nofollow" });
    }

    // ----- API -----
    if (p.startsWith("/api/")) {
      if (req.method !== "GET" && !sameOrigin(req)) return send(res, 403, { error: "Bad origin" });

      if (p === "/api/login" && req.method === "POST") {
        const ip = ipOf(req);
        const a = attempts.get(ip) || { n: 0, until: 0 };
        if (a.until > Date.now()) return send(res, 429, { error: "Too many tries. Wait 15 minutes and try again." });
        const { username, password } = await readBody(req, 10_000);
        if (ADMIN_USER && ADMIN_PASS && same(username || "", ADMIN_USER) && same(password || "", ADMIN_PASS)) {
          attempts.delete(ip);
          const tok = crypto.randomBytes(32).toString("hex");
          sessions.set(tok, Date.now() + SESSION_HOURS * 3600e3);
          const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
          return send(res, 200, { ok: true }, { "Set-Cookie": `hsid=${tok}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}${secure}` });
        }
        a.n += 1;
        if (a.n >= 8) { a.until = Date.now() + 15 * 60e3; a.n = 0; }
        attempts.set(ip, a);
        return send(res, 401, { error: "Wrong username or password." });
      }

      if (p === "/api/logout" && req.method === "POST") {
        sessions.delete(cookies(req).hsid);
        return send(res, 200, { ok: true }, { "Set-Cookie": "hsid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" });
      }

      if (p === "/api/me") return send(res, 200, { loggedIn: isAuthed(req) });

      if (!isAuthed(req)) return send(res, 401, { error: "Please log in again." });

      if (p === "/api/catalog" && req.method === "PUT") {
        const body = await readBody(req, 5_000_000);
        const err = validCatalog(body);
        if (err) return send(res, 400, { error: err });
        const saved = saveCatalog(body);
        return send(res, 200, { ok: true, updatedAt: saved.updatedAt });
      }

      if (p === "/api/upload" && req.method === "POST") {
        const { dataUrl } = await readBody(req, 8_000_000);
        const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || "");
        if (!m) return send(res, 400, { error: "Please upload a JPG, PNG or WEBP photo." });
        const buf = Buffer.from(m[2], "base64");
        if (buf.length > 4_000_000) return send(res, 413, { error: "Photo is too big." });
        const ext = m[1] === "jpeg" ? "jpg" : m[1];
        const name = `u${Date.now()}${crypto.randomBytes(3).toString("hex")}.${ext}`;
        fs.mkdirSync(UPLOADS, { recursive: true });
        fs.writeFileSync(path.join(UPLOADS, name), buf);
        return send(res, 200, { ok: true, path: `assets/products/${name}` });
      }

      return send(res, 404, { error: "Not found" });
    }

    // ----- public site -----
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method not allowed");
    if (p === "/") p = "/index.html";
    if (PUBLIC_FILES.has(p)) return serveFile(res, p, p === "/data/catalog.json" ? { "Cache-Control": "no-store" } : {});
    if (/^\/assets\/[A-Za-z0-9_\-/.]+$/.test(p) && !p.includes("..") && TYPES[path.extname(p).toLowerCase()]) return serveFile(res, p);
    return send(res, 404, "Not found");
  } catch (e) {
    return send(res, e.code === 413 ? 413 : e.code === 400 ? 400 : 500, { error: e.code ? e.message : "Server error" });
  }
});

server.listen(PORT, () => console.log(`Hemani Tradelinks running at http://localhost:${PORT}  (admin: /admin)`));
