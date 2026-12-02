#!/usr/bin/env node
/**
 * Hossam Elwardany — personal site server.
 * Zero dependencies: Node 18+ standard library only.
 *
 *   npm start            (or: node server.js)
 *
 * Environment variables (see .env.example):
 *   PORT             default 3000
 *   ADMIN_PASSWORD   dashboard password (set this; otherwise one is generated and printed once)
 *   SESSION_SECRET   cookie signing secret (optional; generated and stored in data/.session-secret)
 *   SITE_URL         public base URL, used for canonical links and sitemap
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");

// minimal .env loader (no dependency): lets `node server.js` pick up .env
try {
  const envPath = path.join(__dirname, ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (!m) continue;
      const value = m[2].replace(/^["']|["']$/g, "");
      if (process.env[m[1]] === undefined) process.env[m[1]] = value;
    }
  }
} catch (e) { /* ignore malformed .env */ }

const ROOT = __dirname;
const PUB = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const AUTH_FILE = path.join(DATA_DIR, "auth.json");
const SECRET_FILE = path.join(DATA_DIR, ".session-secret");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const PUBLIC_SNAPSHOT = path.join(PUB, "data", "content.json");

const PORT = Number(process.env.PORT || 3000);
const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");
const SESSION_HOURS = 12;

/* ------------------------------------------------------------------ utils */
const now = () => new Date().toISOString();
const id = (prefix = "id") => `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
const json = (res, code, body, headers = {}) => {
  const payload = JSON.stringify(body);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(payload);
};
const fail = (res, code, message, extra = {}) => json(res, code, { error: message, ...extra });
const clean = (v, max = 4000) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const slugify = (v) =>
  String(v || "")
    .trim()
    .replace(/[\s/\\]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || id("item");

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return fallback; }
}
function writeFileAtomic(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, contents);
  fs.renameSync(tmp, file);
}

/* ------------------------------------------------------------------ database */
let db = readJson(DB_FILE, null);
if (!db) {
  console.error("data/db.json is missing. Restore it from a backup or from the repository.");
  process.exit(1);
}
db.site = db.site || {};
db.services = db.services || [];
db.projects = db.projects || [];
db.books = db.books || [];
db.certificates = db.certificates || [];
db.articles = db.articles || [];
db.testimonials = db.testimonials || [];
db.clients = db.clients || [];
db.leads = db.leads || [];
db.media = db.media || [];
db.activity = db.activity || [];

function saveDb(reason = "update", actor = "system") {
  writeFileAtomic(DB_FILE, JSON.stringify(db, null, 2));
  // keep a static snapshot so the public pages also work on plain static hosting
  const snapshot = {
    site: db.site,
    services: db.services.filter((i) => (i.status || "published") === "published"),
    projects: db.projects.filter((i) => (i.status || "published") === "published"),
    books: db.books.filter((i) => (i.status || "published") === "published"),
    certificates: db.certificates.filter((i) => (i.status || "published") === "published"),
    articles: db.articles.filter((i) => (i.status || "published") === "published"),
    testimonials: db.testimonials.filter((i) => (i.status || "published") === "published"),
    clients: (db.clients || []).filter((i) => (i.status || "published") === "published"),
    ui: db.ui,
    generatedAt: now(),
  };
  writeFileAtomic(PUBLIC_SNAPSHOT, JSON.stringify(snapshot, null, 2));
  rotateBackups();
  log(reason, actor);
}

function rotateBackups() {
  try {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const stamp = now().replace(/[:.]/g, "-");
    writeFileAtomic(path.join(BACKUP_DIR, `db-${stamp}.json`), JSON.stringify(db, null, 2));
    const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith("db-")).sort();
    while (files.length > 30) fs.unlinkSync(path.join(BACKUP_DIR, files.shift()));
  } catch (e) {
    console.error("backup failed:", e.message);
  }
}

function log(action, actor = "admin") {
  db.activity.unshift({ id: id("log"), at: now(), actor, action });
  db.activity = db.activity.slice(0, 400);
}

/* ------------------------------------------------------------------ auth */
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
}
// The password Hossam asked for. Weak by design of his choice: 7 digits.
// It is a documented first-run default, meant to be changed from the dashboard.
const INITIAL_PASSWORD = process.env.ADMIN_PASSWORD || "1321994";
const WEAK_PASSWORD_WARNING =
  "This password is short and numeric. Change it from the dashboard to a longer one (12+ characters, letters and numbers).";

function ensureAuth() {
  const envPassword = process.env.ADMIN_PASSWORD;
  let auth = readJson(AUTH_FILE, null);
  if (envPassword) {
    const envHash = auth && auth.salt ? hashPassword(envPassword, auth.salt) : "";
    const matches = auth && auth.hash && envHash.length === auth.hash.length && crypto.timingSafeEqual(Buffer.from(envHash), Buffer.from(auth.hash));
    if (!matches) {
      const salt = auth && auth.salt ? auth.salt : crypto.randomBytes(16).toString("hex");
      auth = { salt, hash: hashPassword(envPassword, salt), updatedAt: now() };
      writeFileAtomic(AUTH_FILE, JSON.stringify(auth, null, 2));
      console.log("[auth] password set from ADMIN_PASSWORD");
    }
  } else if (!auth) {
    const salt = crypto.randomBytes(16).toString("hex");
    auth = { salt, hash: hashPassword(INITIAL_PASSWORD, salt), updatedAt: now(), epoch: crypto.randomBytes(8).toString("hex") };
    writeFileAtomic(AUTH_FILE, JSON.stringify(auth, null, 2));
    console.log("=".repeat(64));
    console.log(`[auth] First run: dashboard password is "${INITIAL_PASSWORD}"`);
    console.log(`[auth] ${WEAK_PASSWORD_WARNING}`);
    console.log("=".repeat(64));
  }
  return auth;
}
let AUTH = ensureAuth();

let SECRET = process.env.SESSION_SECRET;
if (!SECRET) {
  try { SECRET = fs.readFileSync(SECRET_FILE, "utf8").trim(); } catch (e) { SECRET = ""; }
  if (!SECRET) {
    SECRET = crypto.randomBytes(32).toString("hex");
    writeFileAtomic(SECRET_FILE, SECRET);
  }
}

const b64 = (buf) => Buffer.from(buf).toString("base64url");
const sign = (payload) => crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");

function createSession() {
  const csrf = crypto.randomBytes(24).toString("base64url");
  const payload = b64(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600e3, n: crypto.randomBytes(6).toString("hex"), csrf, epoch: AUTH.epoch || "" }));
  return { token: `${payload}.${sign(payload)}`, csrf };
}
function sessionOf(req) {
  const token = parseCookies(req).he_session;
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!(data.exp > Date.now())) return null;
    if ((AUTH.epoch || "") !== (data.epoch || "")) return null; // password changed: old sessions die
    return data;
  } catch (e) { return null; }
}
const sameOrigin = (req) => {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser client (curl/tests); the session cookie is still required
  try {
    return new URL(origin).host === (req.headers.host || "");
  } catch (e) { return false; }
};
function verifySession(token) {
  if (!token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.exp > Date.now();
  } catch (e) { return false; }
}
function parseCookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((pair) => {
    const idx = pair.indexOf("=");
    if (idx > 0) out[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
  });
  return out;
}
const isAuthed = (req) => Boolean(sessionOf(req));

/* rate limiting: login + public forms */
const buckets = new Map();
function rateLimit(key, limit, windowMs) {
  const t = Date.now();
  const entry = buckets.get(key);
  if (!entry || t - entry.start > windowMs) {
    buckets.set(key, { start: t, count: 1 });
    return { ok: true, remaining: limit - 1 };
  }
  entry.count += 1;
  return { ok: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
}
const clientIp = (req) => (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "unknown";

/* account lockout: the dashboard password is short, so brute force must be slow */
const loginFails = new Map();
const LOCK_AFTER = 5;
const LOCK_MS = 15 * 60e3;
function loginLockState(key) {
  const e = loginFails.get(key);
  if (!e) return { locked: false, failures: 0 };
  if (e.lockedUntil && e.lockedUntil > Date.now()) return { locked: true, retryIn: Math.ceil((e.lockedUntil - Date.now()) / 1000), failures: e.failures };
  if (e.lockedUntil && e.lockedUntil <= Date.now()) loginFails.delete(key);
  return { locked: false, failures: e.failures || 0 };
}
function noteLoginFail(key) {
  const e = loginFails.get(key) || { failures: 0, firstAt: Date.now() };
  e.failures += 1;
  if (e.failures >= LOCK_AFTER) e.lockedUntil = Date.now() + LOCK_MS;
  loginFails.set(key, e);
}
const clearLoginFails = (key) => loginFails.delete(key);
setInterval(() => {
  const t = Date.now();
  for (const [k, e] of buckets) if (t - e.start > 3600e3) buckets.delete(k);
  for (const [k, e] of loginFails) if ((e.lockedUntil ? e.lockedUntil < t : t - e.firstAt > LOCK_MS)) loginFails.delete(k);
}, 10 * 60e3).unref();

/* ------------------------------------------------------------------ content shaping */
const PUBLISHED = (list) => (list || []).filter((i) => (i.status || "published") === "published");
function publicContent() {
  return {
    site: db.site,
    services: PUBLISHED(db.services),
    projects: PUBLISHED(db.projects),
    books: PUBLISHED(db.books),
    certificates: PUBLISHED(db.certificates),
    articles: PUBLISHED(db.articles),
    testimonials: PUBLISHED(db.testimonials),
    clients: PUBLISHED(db.clients),
    ui: db.ui,
  };
}

/* ------------------------------------------------------------------ static files */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

const ROUTES = {
  "/": "index.html",
  "/about": "about.html",
  "/services": "services.html",
  "/projects": "projects.html",
  "/books": "books.html",
  "/certificates": "certificates.html",
  "/articles": "articles.html",
  "/contact": "contact.html",
  "/consultation": "consultation.html",
  "/privacy": "privacy.html",
  "/terms": "terms.html",
  "/admin": "admin.html",
  "/login": "admin.html",
};
const DETAIL = [
  { prefix: "/services/", file: "service.html", type: "service" },
  { prefix: "/projects/", file: "project.html", type: "project" },
  { prefix: "/articles/", file: "article.html", type: "article" },
];

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function metaFor(type, slug) {
  const site = db.site;
  const base = SITE_URL || "";
  if (type === "service") {
    const s = db.services.find((x) => x.slug === slug);
    if (!s) return null;
    return {
      title: `${s.title} | ${site.nameAr}`,
      description: s.short || s.full || site.seo.metaDescription,
      canonical: `${base}/services/${s.slug}`,
      image: `${base}${site.seo.ogImage || "/assets/img/og-cover.jpg"}`,
      ld: {
        "@context": "https://schema.org",
        "@type": "Service",
        name: s.title,
        description: s.short || s.full,
        serviceType: s.category,
        provider: { "@type": "Person", name: site.nameEn, url: base || undefined },
        areaServed: site.address,
      },
      breadcrumb: [["الرئيسية", "/"], ["الخدمات", "/services"], [s.title, `/services/${s.slug}`]],
    };
  }
  if (type === "project") {
    const p = db.projects.find((x) => x.slug === slug);
    if (!p) return null;
    return {
      title: `${p.name} | ${site.nameAr}`,
      description: p.challenge || p.description || site.seo.metaDescription,
      canonical: `${base}/projects/${p.slug}`,
      image: p.image ? `${base}${p.image}` : `${base}${site.seo.ogImage}`,
      ld: { "@context": "https://schema.org", "@type": "CreativeWork", name: p.name, description: p.challenge || p.description },
      breadcrumb: [["الرئيسية", "/"], ["المشروعات", "/projects"], [p.name, `/projects/${p.slug}`]],
    };
  }
  const a = db.articles.find((x) => x.slug === slug);
  if (!a) return null;
  return {
    title: `${a.seoTitle || a.title} | ${site.nameAr}`,
    description: a.metaDescription || a.excerpt || site.seo.metaDescription,
    canonical: `${base}/articles/${a.slug}`,
    image: a.image ? `${base}${a.image}` : `${base}${site.seo.ogImage}`,
    ld: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description: a.excerpt || "",
      datePublished: a.date || undefined,
      author: { "@type": "Person", name: a.author || site.nameEn },
      image: a.image ? `${base}${a.image}` : undefined,
    },
    breadcrumb: [["الرئيسية", "/"], ["المقالات", "/articles"], [a.title, `/articles/${a.slug}`]],
  };
}

function injectMeta(html, meta) {
  if (!meta) return html;
  const e = escapeHtml;
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${e(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${e(meta.description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${e(meta.canonical)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${e(meta.title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${e(meta.description)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${e(meta.canonical)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${e(meta.image)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${e(meta.title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${e(meta.description)}">`);
  const blocks = [`<script type="application/ld+json" id="ld-page">${JSON.stringify(meta.ld)}</script>`];
  if (meta.breadcrumb) {
    blocks.push(`<script type="application/ld+json" id="ld-breadcrumb">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: meta.breadcrumb.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: (SITE_URL || "") + url })),
    })}</script>`);
  }
  return out.replace("</head>", blocks.join("\n") + "\n</head>");
}

function sendHtml(req, res, file, meta, status = 200) {
  fs.readFile(path.join(PUB, file), "utf8", (err, html) => {
    if (err) return notFound(req, res);
    const body = Buffer.from(injectMeta(html, meta), "utf8");
    res.writeHead(status, {
      "Content-Type": MIME[".html"],
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(body);
  });
}

function sendFile(req, res, filePath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return notFound(req, res);
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const cache = ext === ".html" ? "no-cache" : "public, max-age=3600";
    res.writeHead(200, { "Content-Type": type, "Content-Length": stat.size, "Cache-Control": cache });
    fs.createReadStream(filePath).pipe(res);
  });
}

function notFound(req, res) {
  const accepts = req.headers.accept || "";
  if (accepts.includes("text/html")) return sendHtml(req, res, "404.html", null, 404);
  return fail(res, 404, "not found");
}

/* ------------------------------------------------------------------ sitemap */
function sitemap() {
  const base = SITE_URL || "";
  const urls = [
    "/", "/about", "/services", "/projects", "/books", "/certificates", "/articles", "/contact", "/consultation", "/privacy", "/terms",
    ...PUBLISHED(db.services).map((s) => `/services/${s.slug}`),
    ...PUBLISHED(db.projects).map((p) => `/projects/${p.slug}`),
    ...PUBLISHED(db.articles).map((a) => `/articles/${a.slug}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join("\n")}
</urlset>`;
}

/* ------------------------------------------------------------------ request body */
function readBody(req, limit = 200 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(new Error("payload too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error("invalid json")); }
    });
    req.on("error", reject);
  });
}

/* ------------------------------------------------------------------ lead handling */
function validateLead(payload) {
  const errors = [];
  const lead = {
    id: id("lead"),
    type: clean(payload.type, 20) === "consultation" ? "consultation" : "contact",
    name: clean(payload.name, 120),
    phone: clean(payload.phone, 32),
    email: clean(payload.email, 160),
    organization: clean(payload.organization, 160),
    service: clean(payload.service, 160),
    preferredDate: clean(payload.preferredDate, 20),
    preferredTime: clean(payload.preferredTime, 20),
    message: clean(payload.message, 4000),
    status: "new",
    createdAt: now(),
    ip: "",
    userAgent: "",
  };
  if (lead.name.length < 2) errors.push("name");
  if (!/^[0-9+\s()-]{8,20}$/.test(lead.phone)) errors.push("phone");
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) errors.push("email");
  if (lead.message.length < 3) errors.push("message");
  return { lead, errors };
}

/* ------------------------------------------------------------------ admin API */
function collectionName(name) {
  const allowed = ["services", "projects", "books", "certificates", "articles", "testimonials", "clients", "leads", "media"];
  return allowed.includes(name) ? name : null;
}

const BANNED_KEYS = new Set(["__proto__", "constructor", "prototype"]);
function sanitizeRecord(value, depth = 0) {
  if (depth > 6) return null;
  if (typeof value === "string") return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, 20000);
  if (typeof value === "number" || typeof value === "boolean" || value === null) return value;
  if (Array.isArray(value)) return value.slice(0, 200).map((v) => sanitizeRecord(v, depth + 1));
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (BANNED_KEYS.has(k) || k.startsWith("$")) continue;
      out[String(k).slice(0, 60)] = sanitizeRecord(v, depth + 1);
    }
    return out;
  }
  return null;
}

function adminCreate(collection, body) {
  const item = { ...sanitizeRecord(body) };
  item.id = item.id || id(collection.slice(0, 2));
  if (["services", "projects", "articles"].includes(collection)) {
    item.slug = clean(item.slug) || slugify(item.title || item.name || "");
  }
  if (item.order == null || item.order === "") item.order = db[collection].length + 1;
  item.status = item.status || "draft";
  item.updatedAt = now();
  db[collection].push(item);
  return item;
}

function adminUpdate(collection, itemId, body) {
  const idx = db[collection].findIndex((i) => i.id === itemId);
  if (idx === -1) return null;
  const merged = { ...db[collection][idx], ...sanitizeRecord(body), id: itemId, updatedAt: now() };
  if (["services", "projects", "articles"].includes(collection) && !clean(merged.slug)) {
    merged.slug = slugify(merged.title || merged.name || "");
  }
  db[collection][idx] = merged;
  return merged;
}

async function handleAdmin(req, res, urlPath, method) {
  if (urlPath === "/api/admin/session" && method === "GET") {
    const s = sessionOf(req);
    return json(res, 200, { ok: Boolean(s), csrfToken: s ? s.csrf : "", expiresInHours: SESSION_HOURS });
  }
  const session = sessionOf(req);
  if (!session) return fail(res, 401, "unauthorized");
  if (method !== "GET" && method !== "HEAD") {
    if (!sameOrigin(req)) return fail(res, 403, "طلب من مصدر غير معروف");
    const token = String(req.headers["x-csrf-token"] || "");
    if (!token || token.length !== String(session.csrf || "").length || !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(String(session.csrf || "")))) {
      return fail(res, 403, "رمز الحماية غير صحيح. أعد تحميل الصفحة.");
    }
  }

  if (urlPath === "/api/admin/content" && method === "GET") {
    return json(res, 200, { ...db, generatedAt: now() });
  }

  if (urlPath === "/api/admin/content" && method === "PUT") {
    const body = await readBody(req, 5 * 1024 * 1024);
    if (!body || typeof body !== "object") return fail(res, 400, "invalid body");
    ["site", "services", "projects", "books", "certificates", "articles", "testimonials", "clients", "leads", "media", "activity"].forEach((k) => {
      if (body[k] != null) db[k] = body[k];
    });
    saveDb("استبدال كامل للمحتوى", "admin");
    return json(res, 200, { ok: true });
  }

  if (urlPath === "/api/admin/leads.csv" && method === "GET") {
    const head = ["id", "createdAt", "type", "name", "phone", "email", "organization", "service", "preferredDate", "preferredTime", "status", "message"];
    const rows = [head.join(",")].concat(
      db.leads.map((l) => head.map((k) => `"${String(l[k] == null ? "" : l[k]).replace(/"/g, '""')}"`).join(","))
    );
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${now().slice(0, 10)}.csv"`,
    });
    return res.end("\uFEFF" + rows.join("\n"));
  }

  if (urlPath === "/api/admin/password" && method === "POST") {
    const body = await readBody(req);
    const current = String(body.current || "");
    if (hashPassword(current, AUTH.salt) !== AUTH.hash) return fail(res, 403, "كلمة المرور الحالية غير صحيحة");
    const next = String(body.next || "");
    if (next.length < 6) return fail(res, 400, "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
    const weak = next.length < 10 || /^\d+$/.test(next);
    const salt = crypto.randomBytes(16).toString("hex");
    AUTH = { salt, hash: hashPassword(next, salt), updatedAt: now(), epoch: crypto.randomBytes(8).toString("hex") };
    writeFileAtomic(AUTH_FILE, JSON.stringify(AUTH, null, 2));
    log("تغيير كلمة المرور");
    saveDb("تغيير كلمة المرور", "admin");
    return json(res, 200, {
      ok: true,
      weak,
      warning: weak ? WEAK_PASSWORD_WARNING : "",
      note: "إذا كان ADMIN_PASSWORD مضبوطًا في البيئة فسيُعاد ضبطها عند إعادة التشغيل.",
    });
  }

  if (urlPath === "/api/admin/media/upload" && method === "POST") {
    const body = await readBody(req, 4 * 1024 * 1024);
    const match = /^data:([a-z/+.-]+);base64,(.+)$/i.exec(String(body.dataUrl || ""));
    if (!match) return fail(res, 400, "صيغة الصورة غير مدعومة");
    const mime = match[1].toLowerCase();
    const extMap = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
    const ext = extMap[mime];
    if (!ext) return fail(res, 415, "يُسمح بالصور فقط (jpg, png, webp, gif)");
    const buf = Buffer.from(match[2], "base64");
    if (!buf.length) return fail(res, 400, "ملف فارغ");
    if (buf.length > 2.5 * 1024 * 1024) return fail(res, 413, "حجم الصورة أكبر من 2.5 ميجابايت");
    // the bytes must really be an image of the declared type
    const sniff = (b) => {
      if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
      if (b.length > 8 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
      if (b.length > 6 && b.slice(0, 6).toString("latin1").match(/^GIF8[79]a$/)) return "image/gif";
      if (b.length > 12 && b.slice(0, 4).toString("latin1") === "RIFF" && b.slice(8, 12).toString("latin1") === "WEBP") return "image/webp";
      return "";
    };
    const realType = sniff(buf);
    if (realType !== mime) return fail(res, 415, "الملف ليس صورة صحيحة من النوع المعلن");
    const base = slugify(String(body.name || "image").replace(/\.[a-z0-9]+$/i, "")).slice(0, 48) || "image";
    const filename = `${base}-${crypto.randomBytes(3).toString("hex")}${ext}`;
    const dir = path.join(PUB, "assets", "uploads");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, filename), buf);
    const item = { id: id("media"), url: `/assets/uploads/${filename}`, name: clean(body.name, 160) || filename, type: "image", size: buf.length, createdAt: now() };
    db.media.unshift(item);
    saveDb("رفع صورة", "admin");
    return json(res, 201, { item });
  }

  if (urlPath === "/api/admin/backups" && method === "GET") {
    let files = [];
    try { files = fs.readdirSync(BACKUP_DIR).filter((f) => f.endsWith(".json")).sort().reverse().slice(0, 30); } catch (e) { files = []; }
    return json(res, 200, { backups: files });
  }

  const m = urlPath.match(/^\/api\/admin\/([a-z]+)(?:\/([^/]+))?$/);
  if (m) {
    const collection = collectionName(m[1]);
    if (!collection) return fail(res, 404, "unknown collection");
    const itemId = m[2] ? decodeURIComponent(m[2]) : null;

    if (method === "GET" && !itemId) return json(res, 200, { items: db[collection] });
    if (method === "POST" && !itemId) {
      const body = await readBody(req, 1024 * 1024);
      const item = adminCreate(collection, body);
      saveDb(`إضافة ${collection}`, "admin");
      return json(res, 201, { item });
    }
    if (method === "PUT" && itemId) {
      const body = await readBody(req, 1024 * 1024);
      const item = adminUpdate(collection, itemId, body);
      if (!item) return fail(res, 404, "not found");
      saveDb(`تعديل ${collection}`, "admin");
      return json(res, 200, { item });
    }
    if (method === "DELETE" && itemId) {
      const idx = db[collection].findIndex((i) => i.id === itemId);
      if (idx === -1) return fail(res, 404, "not found");
      if (collection === "media") {
        const url = db[collection][idx].url || "";
        if (url.startsWith("/assets/uploads/")) {
          try { fs.unlinkSync(path.join(PUB, url.replace(/^\//, ""))); } catch (e) { /* file already gone */ }
        }
      }
      db[collection].splice(idx, 1);
      saveDb(`حذف ${collection}`, "admin");
      return json(res, 200, { ok: true });
    }
  }
  return fail(res, 404, "not found");
}

/* ------------------------------------------------------------------ server */
const server = http.createServer(async (req, res) => {
  const started = Date.now();
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch (e) {
    return fail(res, 400, "bad request");
  }
  const method = req.method.toUpperCase();

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
  if (req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; object-src 'none'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'"
  );

  try {
    /* ---------- api ---------- */
    if (urlPath === "/api/content" && method === "GET") return json(res, 200, publicContent());

    if (urlPath === "/api/leads" && method === "POST") {
      const rl = rateLimit(`lead:${clientIp(req)}`, 8, 3600e3);
      if (!rl.ok) return fail(res, 429, "تم إرسال عدد كبير من الطلبات. حاول لاحقًا.");
      const body = await readBody(req, 32 * 1024);
      if (body.website) return json(res, 200, { ok: true, message: "تم استلام طلبك." }); // honeypot
      const { lead, errors } = validateLead(body);
      if (errors.length) return fail(res, 422, "بيانات غير مكتملة أو غير صحيحة", { fields: errors });
      lead.ip = clientIp(req);
      lead.userAgent = clean(req.headers["user-agent"], 200);
      db.leads.unshift(lead);
      saveDb("طلب جديد من الموقع", "visitor");
      console.log(`[lead] ${lead.type} — ${lead.name} — ${lead.phone}`);
      return json(res, 201, {
        ok: true,
        id: lead.id,
        message: lead.type === "consultation"
          ? "تم استلام طلب الاستشارة. سيتم التواصل معك لتحديد الموعد."
          : "تم استلام رسالتك بنجاح، وسيتم التواصل معك في أقرب وقت.",
      });
    }

    if (urlPath === "/api/admin/login" && method === "POST") {
      const ip = clientIp(req);
      if (!sameOrigin(req)) return fail(res, 403, "طلب من مصدر غير معروف");
      const lock = loginLockState(ip);
      if (lock.locked) return fail(res, 429, `تم إيقاف المحاولات مؤقتًا. حاول بعد ${Math.ceil((lock.retryIn || 0) / 60)} دقيقة.`, { retryIn: lock.retryIn });
      const rl = rateLimit(`login:${ip}`, 10, 15 * 60e3);
      if (!rl.ok) return fail(res, 429, "محاولات كثيرة. انتظر 15 دقيقة.");
      const body = await readBody(req, 4096);
      const candidate = String(body.password || "");
      const candidateHash = candidate ? hashPassword(candidate, AUTH.salt) : "";
      const ok = candidateHash.length === AUTH.hash.length && crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(AUTH.hash));
      if (!ok) {
        noteLoginFail(ip);
        const state = loginLockState(ip);
        console.warn(`[auth] failed login from ${ip} (${state.failures}/${LOCK_AFTER})`);
        await new Promise((r) => setTimeout(r, 400));
        return fail(res, 401, "كلمة المرور غير صحيحة", { attemptsLeft: Math.max(0, LOCK_AFTER - state.failures) });
      }
      clearLoginFails(ip);
      const session = createSession();
      const secure = req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production";
      res.setHeader("Set-Cookie", `he_session=${session.token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure ? "; Secure" : ""}`);
      log("تسجيل دخول", "admin");
      saveDb("تسجيل دخول", "admin");
      return json(res, 200, { ok: true, csrfToken: session.csrf, weakPassword: String(body.password || "").length < 10 || /^\d+$/.test(String(body.password || "")) });
    }

    if (urlPath === "/api/admin/logout" && method === "POST") {
      res.setHeader("Set-Cookie", "he_session=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0");
      return json(res, 200, { ok: true });
    }

    if (urlPath.startsWith("/api/admin/")) return await handleAdmin(req, res, urlPath, method);

    if (urlPath === "/api/health") return json(res, 200, { ok: true, uptime: process.uptime() });

    /* ---------- seo files ---------- */
    if (urlPath === "/sitemap.xml") {
      res.writeHead(200, { "Content-Type": MIME[".xml"], "Cache-Control": "public, max-age=600" });
      return res.end(sitemap());
    }
    if (urlPath === "/robots.txt") {
      const base = SITE_URL || `http://${req.headers.host || "localhost"}`;
      res.writeHead(200, { "Content-Type": MIME[".txt"] });
      return res.end(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
    }

    /* ---------- redirects for legacy URLs ---------- */
    if (urlPath === "/settings.html") {
      res.writeHead(301, { Location: "/admin" });
      return res.end();
    }
    const legacy = { "/index.html": "/", "/about.html": "/about", "/services.html": "/services", "/projects.html": "/projects", "/books.html": "/books", "/certificates.html": "/certificates", "/articles.html": "/articles", "/contact.html": "/contact", "/consultation.html": "/consultation" };
    if (legacy[urlPath]) {
      res.writeHead(301, { Location: legacy[urlPath] });
      return res.end();
    }

    /* ---------- clean routes ---------- */
    if (method === "GET" || method === "HEAD") {
      if (ROUTES[urlPath]) return sendHtml(req, res, ROUTES[urlPath]);
      for (const d of DETAIL) {
        if (urlPath.startsWith(d.prefix) && urlPath.length > d.prefix.length) {
          const slug = urlPath.slice(d.prefix.length).replace(/\/$/, "");
          const meta = metaFor(d.type, slug);
          if (!meta) return notFound(req, res);
          return sendHtml(req, res, d.file, meta);
        }
      }
      const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
      const filePath = path.join(PUB, safe);
      if (filePath.startsWith(PUB)) {
        fs.stat(filePath, (err, stat) => {
          if (!err && stat.isFile()) return sendFile(req, res, filePath);
          return notFound(req, res);
        });
        return;
      }
    }

    return notFound(req, res);
  } catch (err) {
    console.error("[error]", err.message);
    if (!res.headersSent) return fail(res, 500, "حدث خطأ غير متوقع");
  } finally {
    if (process.env.LOG_REQUESTS) console.log(`${method} ${urlPath} ${res.statusCode} ${Date.now() - started}ms`);
  }
});

/* ensure the static snapshot exists on first boot */
saveDb("بدء التشغيل", "system");

server.listen(PORT, () => {
  console.log(`\n  Hossam Elwardany site running on http://localhost:${PORT}`);
  console.log(`  Public site:  http://localhost:${PORT}/`);
  console.log(`  Dashboard:    http://localhost:${PORT}/admin`);
  if (!SITE_URL) console.log("  Tip: set SITE_URL so canonical links and the sitemap use your real domain.\n");
});
