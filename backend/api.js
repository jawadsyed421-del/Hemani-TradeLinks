/* Hemani Tradelinks — backend for /api/* (shared by local server.js and Vercel's api/[...path].js)
   Settings come from environment variables (Vercel → Project → Settings → Environment Variables),
   or from a local .env file when running `node server.js`. No secrets live in this code. */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const tls = require("tls");

// Also trust the computer's own certificate list (needed when antivirus/network software inspects HTTPS).
try {
  if (typeof tls.setDefaultCACertificates === "function" && typeof tls.getCACertificates === "function") {
    tls.setDefaultCACertificates([...new Set([...tls.getCACertificates("default"), ...tls.getCACertificates("system")])]);
  }
} catch (e) { /* not available on this Node version — fine */ }

const ROOT = path.join(__dirname, "..");
const CATALOG = path.join(ROOT, "data", "catalog.json");
const BACKUPS = path.join(ROOT, "data", "backups");
const UPLOADS = path.join(ROOT, "assets", "products");
const ON_VERCEL = !!process.env.VERCEL;

/* ---------- settings ---------- */
function loadEnv() {
  const env = {};
  try {
    for (const line of fs.readFileSync(path.join(ROOT, ".env"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch (e) { /* no .env file (normal on Vercel) */ }
  return { ...env, ...process.env };
}
const ENV = loadEnv();
const ADMIN_USER = (ENV.ADMIN_USER || "").trim();
const ADMIN_PASS = (ENV.ADMIN_PASS || "").trim();

const SB_URL = (ENV.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SB_KEY = (ENV.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const SB_BUCKET = (ENV.SUPABASE_BUCKET || "product-photos").trim();
const USE_SB = /^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/.test(SB_URL) && SB_KEY.length > 20;
const SB_PUBLIC = `${SB_URL}/storage/v1/object/public/${SB_BUCKET}/`;

function startupWarnings() {
  const w = [];
  if (!ADMIN_USER || !ADMIN_PASS) w.push("ADMIN_USER / ADMIN_PASS are not set — admin login is disabled.");
  if (SB_KEY.startsWith("sb_publishable_")) w.push("SUPABASE_SERVICE_ROLE_KEY is a publishable key. Use the SECRET key (sb_secret_...).");
  if ((SB_URL || SB_KEY) && !USE_SB) w.push("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY look wrong — Supabase is off.");
  if (ON_VERCEL && !USE_SB) w.push("On Vercel, Supabase settings are required to save changes.");
  return w;
}
startupWarnings().forEach((m) => console.warn("WARNING:", m));

/* ---------- Supabase ---------- */
async function sb(pathname, opts = {}) {
  let res;
  try {
    res = await fetch(SB_URL + pathname, {
      signal: AbortSignal.timeout(15000),
      ...opts,
      // New "sb_secret_..." keys go only in the apikey header; old service_role JWTs also go in Authorization.
      headers: { apikey: SB_KEY, ...(SB_KEY.startsWith("eyJ") ? { Authorization: `Bearer ${SB_KEY}` } : {}), ...(opts.headers || {}) },
    });
  } catch (e) {
    throw new Error(`Supabase network error: ${(e.cause && (e.cause.code || e.cause.message)) || e.message}`);
  }
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 404 && text.includes("PGRST205")) throw new Error("Supabase: tables missing — run supabase/setup.sql in the Supabase SQL Editor.");
    if (res.status === 403 && text.includes("42501")) throw new Error("Supabase: permission denied — run supabase/grant-access.sql in the Supabase SQL Editor.");
    throw new Error(`Supabase ${res.status}: ${text.slice(0, 200)}`);
  }
  return text ? JSON.parse(text) : null;
}

const readLocalCatalog = () => JSON.parse(fs.readFileSync(CATALOG, "utf8"));

async function loadCatalog() {
  if (!USE_SB) return readLocalCatalog();
  const rows = await sb("/rest/v1/catalog?id=eq.1&select=data");
  if (rows && rows.length) return rows[0].data;
  // First run: copy the bundled product list into Supabase
  const seed = readLocalCatalog();
  await sb("/rest/v1/catalog", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ id: 1, data: seed }) });
  console.log("Supabase: copied the bundled product list into the database (first run).");
  return seed;
}

/* ---------- login (stateless signed cookie — works on Vercel) ---------- */
const SESSION_HOURS = 12;
const SECRET = crypto.createHash("sha256")
  .update(ENV.SESSION_SECRET || `${ADMIN_USER}\n${ADMIN_PASS}\n${SB_KEY}\nhemani-admin`).digest();
const attempts = new Map(); // best-effort per-instance limit: ip -> { n, until }

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const sign = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("base64url");

function makeToken() {
  const exp = Date.now() + SESSION_HOURS * 3600e3;
  const body = `${exp}.${crypto.randomBytes(9).toString("base64url")}`;
  return `${body}.${sign(body)}`;
}
function cookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((c) => {
    const i = c.indexOf("=");
    if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim());
  });
  return out;
}
function isAuthed(req) {
  if (!ADMIN_USER || !ADMIN_PASS) return false;
  const tok = cookies(req).hsid || "";
  const i = tok.lastIndexOf(".");
  if (i < 0) return false;
  const body = tok.slice(0, i);
  const exp = Number(body.split(".")[0]);
  return Number.isFinite(exp) && exp > Date.now() && same(tok.slice(i + 1), sign(body));
}
const ipOf = (req) => String(req.headers["x-forwarded-for"] || (req.socket && req.socket.remoteAddress) || "").split(",")[0].trim();
const isHttps = (req) => String(req.headers["x-forwarded-proto"] || "").startsWith("https") || ON_VERCEL;

/* ---------- helpers ---------- */
function send(res, code, body, headers = {}) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(body));
}
function readBody(req, limit) {
  // Vercel may already have parsed the body
  if (req.body !== undefined && req.body !== null) {
    const b = req.body;
    if (Buffer.isBuffer(b) || typeof b === "string") {
      const s = b.toString("utf8");
      if (s.length > limit) return Promise.reject(Object.assign(new Error("Too large"), { code: 413 }));
      try { return Promise.resolve(JSON.parse(s || "{}")); } catch (e) { return Promise.reject(Object.assign(new Error("Bad JSON"), { code: 400 })); }
    }
    return Promise.resolve(b);
  }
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
const imgOk = (v) => v === "" || (str(v, 400) && !v.includes("..") && (
  /^assets\/[A-Za-z0-9_\-/]+\.(jpg|jpeg|png|webp)$/.test(v) ||
  (USE_SB && v.startsWith(SB_PUBLIC) && /^[A-Za-z0-9_\-]+\.(jpg|jpeg|png|webp)$/.test(v.slice(SB_PUBLIC.length)))));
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

function cleanCatalog(c) {
  return {
    updatedAt: new Date().toISOString(),
    sections: c.sections.map((s) => ({ id: s.id, img: s.img, name: { en: s.name.en, hi: s.name.hi, gu: s.name.gu } })),
    products: c.products.map((p) => ({
      id: p.id, cat: p.cat, emoji: p.emoji || "", name: { en: p.name.en, hi: p.name.hi, gu: p.name.gu },
      options: p.options.map((o) => ({ label: o.label, price: o.price, unit: o.unit, step: o.step, img: o.img })),
    })),
  };
}

async function saveCatalog(c) {
  const clean = cleanCatalog(c);
  if (!USE_SB) {
    if (ON_VERCEL) throw Object.assign(new Error("Saving needs Supabase. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel."), { code: 503 });
    fs.mkdirSync(BACKUPS, { recursive: true });
    if (fs.existsSync(CATALOG)) {
      fs.copyFileSync(CATALOG, path.join(BACKUPS, `catalog-${new Date().toISOString().replace(/[:.]/g, "-")}.json`));
      const old = fs.readdirSync(BACKUPS).filter((f) => f.endsWith(".json")).sort();
      old.slice(0, Math.max(0, old.length - 50)).forEach((f) => fs.unlinkSync(path.join(BACKUPS, f)));
    }
    fs.writeFileSync(CATALOG + ".tmp", JSON.stringify(clean, null, 1));
    fs.renameSync(CATALOG + ".tmp", CATALOG);
    return clean;
  }
  const prev = await loadCatalog();
  await sb("/rest/v1/catalog_backups", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ data: prev }) });
  await sb("/rest/v1/catalog?on_conflict=id", { method: "POST",
    headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ id: 1, data: clean, updated_at: clean.updatedAt }) });
  return clean;
}

/* ---------- /api routes ---------- */
async function handleApi(req, res) {
  const p = new URL(req.url, "http://x").pathname.replace(/\/+$/, "");
  try {
    if (req.method !== "GET" && req.method !== "HEAD" && !sameOrigin(req)) return send(res, 403, { error: "Bad origin" });

    // Public: product list for the shop
    if (p === "/api/catalog" && (req.method === "GET" || req.method === "HEAD")) {
      try {
        return send(res, 200, await loadCatalog());
      } catch (e) {
        console.error(e.message, "— showing the bundled product list instead.");
        return send(res, 200, readLocalCatalog());
      }
    }

    if (p === "/api/login" && req.method === "POST") {
      const ip = ipOf(req);
      const a = attempts.get(ip) || { n: 0, until: 0 };
      if (a.until > Date.now()) return send(res, 429, { error: "Too many tries. Wait 15 minutes and try again." });
      if (!ADMIN_USER || !ADMIN_PASS) return send(res, 503, { error: "Admin login is not set up (ADMIN_USER / ADMIN_PASS missing)." });
      const { username, password } = await readBody(req, 10_000);
      if (same(username || "", ADMIN_USER) && same(password || "", ADMIN_PASS)) {
        attempts.delete(ip);
        const secure = isHttps(req) ? "; Secure" : "";
        return send(res, 200, { ok: true }, { "Set-Cookie": `hsid=${makeToken()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_HOURS * 3600}${secure}` });
      }
      a.n += 1;
      if (a.n >= 8) { a.until = Date.now() + 15 * 60e3; a.n = 0; }
      attempts.set(ip, a);
      return send(res, 401, { error: "Wrong username or password." });
    }

    if (p === "/api/logout" && req.method === "POST") {
      return send(res, 200, { ok: true }, { "Set-Cookie": "hsid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" });
    }

    if (p === "/api/me") return send(res, 200, { loggedIn: isAuthed(req), storage: USE_SB ? "supabase" : "local" });

    if (!isAuthed(req)) return send(res, 401, { error: "Please log in again." });

    if (p === "/api/catalog" && req.method === "PUT") {
      const body = await readBody(req, 4_000_000);
      const err = validCatalog(body);
      if (err) return send(res, 400, { error: err });
      const saved = await saveCatalog(body);
      return send(res, 200, { ok: true, updatedAt: saved.updatedAt });
    }

    if (p === "/api/upload" && req.method === "POST") {
      const { dataUrl } = await readBody(req, 4_000_000);
      const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || "");
      if (!m) return send(res, 400, { error: "Please upload a JPG, PNG or WEBP photo." });
      const buf = Buffer.from(m[2], "base64");
      if (buf.length > 2_800_000) return send(res, 413, { error: "Photo is too big." });
      const ext = m[1] === "jpeg" ? "jpg" : m[1];
      const name = `u${Date.now()}${crypto.randomBytes(3).toString("hex")}.${ext}`;
      if (USE_SB) {
        await sb(`/storage/v1/object/${SB_BUCKET}/${name}`, { method: "POST",
          headers: { "Content-Type": `image/${m[1]}`, "x-upsert": "false", "Cache-Control": "31536000" }, body: buf });
        return send(res, 200, { ok: true, path: SB_PUBLIC + name });
      }
      if (ON_VERCEL) return send(res, 503, { error: "Photo upload needs Supabase. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel." });
      fs.mkdirSync(UPLOADS, { recursive: true });
      fs.writeFileSync(path.join(UPLOADS, name), buf);
      return send(res, 200, { ok: true, path: `assets/products/${name}` });
    }

    return send(res, 404, { error: "Not found" });
  } catch (e) {
    if (!e.code) console.error(e.message);
    const msg = String(e.message);
    if (msg.includes("tables missing")) return send(res, 502, { error: "Database tables are missing. Run supabase/setup.sql in the Supabase SQL Editor, then try again." });
    if (msg.includes("permission denied")) return send(res, 502, { error: "Database permission denied. Run supabase/grant-access.sql in the Supabase SQL Editor." });
    if (msg.startsWith("Supabase")) return send(res, 502, { error: "Could not reach the database (Supabase). Check the Supabase settings." });
    const code = [400, 413, 503].includes(e.code) ? e.code : 500;
    return send(res, code, { error: code === 500 ? "Server error" : e.message });
  }
}

module.exports = { handleApi, USE_SB, SB_URL };
