// Static file server for the app + an in-memory mock of the Supabase Auth/PostgREST endpoints the app uses.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname, resolve, dirname } from "node:path";
import { randomUUID } from "node:crypto";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png" };

/** opts.config: override config.js; opts.stripCsp: drop the CSP meta (needed to reach a localhost mock API). */
export function staticServer(port, opts = {}) {
  const srv = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = resolve(join(ROOT, p));
    if (!file.startsWith(ROOT) || file.includes("/.git/")) { res.writeHead(403).end(); return; }
    try {
      if (p === "/config.js" && opts.config) { res.writeHead(200, { "Content-Type": "text/javascript" }).end(opts.config); return; }
      if (opts.files?.[p]) { opts.hits?.push(p); res.writeHead(200, { "Content-Type": p.endsWith(".json") ? "application/json" : "audio/mpeg", "Cache-Control": "no-store" }).end(opts.files[p]); return; }
      if (p.startsWith("/audio/") && opts.files) { res.writeHead(404).end("not found"); return; } // tests never see real generated clips
      let body = await readFile(file);
      if (p === "/index.html" && opts.stripCsp) body = Buffer.from(String(body).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ""));
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" }).end(body);
    } catch { res.writeHead(404).end("not found"); }
  });
  return new Promise((r) => srv.listen(port, "127.0.0.1", () => r(srv)));
}

/** Mirrors public.attempt_core(): validation + scoring of one attempt. Returns [status, json]. */
function attempt(DB, uid, body, limits) {
  const reply = (st, j) => [st, j];

      // mirrors the validation of public.record_attempt()
      const { p_child, p_activity, p_score, p_total, p_answers } = body;
      if (!DB.children.some((c) => c.id === p_child && c.parent_id === uid)) return reply(403, { message: "child_not_found" });
      const fam = [...DB.activities.values()].filter((a) => a.published && (p_activity === a.id || p_activity.startsWith(a.id + ":"))).sort((a, b) => b.id.length - a.id.length)[0];
      if (!fam) return reply(400, { message: "unknown_activity" });
      let stars;
      if (fam.kind === "quiz") {
        if (p_total !== fam.question_count) return reply(400, { message: "invalid_total" });
        if (!Array.isArray(p_answers) || p_answers.length !== p_total) return reply(400, { message: "answers_required" });
        if (p_answers.filter((a) => a.a === a.c).length !== p_score) return reply(400, { message: "score_mismatch" });
        const r = p_score / p_total;
        stars = fam.category === "buku" ? Math.min(3, p_score) : r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
      } else if (fam.kind === "stars") {
        if (p_total !== 3 || p_score < 0 || p_score > 3) return reply(400, { message: "invalid_score" });
        stars = p_score;
      } else stars = 1;
      if (limits && DB.attempts.some((a) => a.child_id === p_child && a.activity_id === p_activity && Date.now() - a.t < 5000)) return reply(400, { message: "too_fast" });
      const key = p_child + "|" + p_activity;
      const prev = DB.progress.get(key);
      const xp = 5 + 10 * Math.max(0, stars - (prev?.stars || 0));
      DB.attempts.push({ child_id: p_child, parent_id: uid, activity_id: p_activity, category: fam.category, score: p_score, total: p_total, stars, xp, answers: p_answers, created_at: new Date().toISOString(), t: Date.now() });
      const row = { child_id: p_child, activity_id: p_activity, parent_id: uid, category: fam.category, stars: Math.max(prev?.stars || 0, stars), best_score: Math.max(prev?.best_score || 0, p_score), total: p_total, plays: (prev?.plays || 0) + 1, updated_at: new Date().toISOString() };
      DB.progress.set(key, row);
      const total_xp = DB.attempts.filter((a) => a.child_id === p_child).reduce((s, a) => s + a.xp, 0);
      return reply(200, { stars, xp, progress: row, total_xp });
}

export function mockSupabase(port, { catalog = [] } = {}) {
  const DB = { users: new Map(), children: [], progress: new Map(), kv: new Map(), feedback: [], attempts: [], favorites: [], admins: new Set(), audit: [],
    activities: new Map(catalog.map((a) => [a.id, { ...a, published: true }])), codes: [], families: [], pins: [], devices: [] };
  const TOK = new Map();
  const srv = createServer(async (req, res) => {
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" };
    const out = (code, obj) => { res.writeHead(code, { ...cors, "Content-Type": "application/json" }); res.end(obj === undefined ? "" : JSON.stringify(obj)); };
    if (req.method === "OPTIONS") return out(204);
    if (srv.down) return out(503, { message: "down" }); // simulates no connection / outage
    const u = new URL(req.url, "http://x");
    const body = await new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => r(d ? JSON.parse(d) : null)); });
    // Google sign-in: a browser navigation (no apikey header), like Supabase's /authorize → Google → callback
    if (u.pathname === "/auth/v1/authorize" && u.searchParams.get("provider") === "google") {
      const back = u.searchParams.get("redirect_to");
      if (srv.googleDeny) { res.writeHead(302, { Location: `${back}#error=access_denied&error_description=User+cancelled` }); return res.end(); }
      const email = srv.googleEmail || "google@e2e.my";
      let e = DB.users.get(email);
      if (!e) { e = { pw: null, user: { id: randomUUID(), email, user_metadata: { name: "Ibu Google", full_name: "Ibu Google" } } }; DB.users.set(email, e); }
      const t = randomUUID(); TOK.set(t, e.user.id);
      res.writeHead(302, { Location: `${back}#access_token=${t}&refresh_token=r-${t}&expires_in=3600&token_type=bearer&provider_token=x` });
      return res.end();
    }
    if (req.headers.apikey !== "anon-test") return out(401, { message: "bad apikey" });
    const issue = (user) => { const t = randomUUID(); TOK.set(t, user.id); return { access_token: t, refresh_token: "r-" + t, expires_in: 3600, user }; };
    if (u.pathname === "/auth/v1/signup") {
      if (DB.users.has(body.email)) return out(422, { msg: "User already registered" });
      const user = { id: randomUUID(), email: body.email, user_metadata: body.data || {} };
      DB.users.set(body.email, { pw: body.password, user });
      return out(200, issue(user));
    }
    if (u.pathname === "/auth/v1/token") {
      if (u.searchParams.get("grant_type") === "refresh_token") return out(400, { error_description: "Invalid Refresh Token" });
      const e = DB.users.get(body.email);
      if (!e || e.pw !== body.password) return out(400, { error_description: "Invalid login credentials" });
      return out(200, issue(e.user));
    }
    if (u.pathname === "/auth/v1/logout") return out(204);
    if (u.pathname === "/auth/v1/settings") return out(200, { external: { email: true, google: !!srv.google } });
    if (u.pathname === "/auth/v1/user" && req.method === "GET") {
      const id = TOK.get((req.headers.authorization || "").replace("Bearer ", ""));
      const e = [...DB.users.values()].find((x) => x.user.id === id);
      return e ? out(200, e.user) : out(401, { msg: "invalid JWT" });
    }
    if (u.pathname === "/rest/v1/feedback" && req.method === "POST") { DB.feedback.push(body); return out(201); }
    // ---- child devices: mirrors migrations 0011/0012 (anon, token-checked) ----
    const DEVKEY = /^(review|shop|gallery):[0-9a-f-]{36}$/;
    const newDev = (parent, label, child, method) => { const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, ""); const d = { id: randomUUID(), parent, token, label: label || "Peranti anak", child_id: child, method, created_at: new Date().toISOString(), last_seen_at: new Date().toISOString() }; DB.devices.push(d); return { ok: true, token, device_id: d.id, child_id: child }; };
    if (u.pathname === "/rest/v1/rpc/redeem_link_code") {
      const code = String(body.p_code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const c = DB.codes.find((x) => x.code === code && x.exp > Date.now());
      if (!c) return out(200, { ok: false, error: "invalid_code" });
      DB.codes = DB.codes.filter((x) => x !== c);
      return out(200, newDev(c.parent, body.p_label, null, "kod"));
    }
    if (u.pathname === "/rest/v1/rpc/family_pin_login") {
      const f = DB.families.find((x) => x.name === String(body.p_family || "").trim().toLowerCase());
      if (!f) return out(200, { ok: false, error: "invalid_login" });
      if (f.locked > Date.now()) return out(200, { ok: false, error: "locked" });
      const pin = DB.pins.find((x) => x.parent === f.parent && x.pin === body.p_pin);
      if (!pin) { if (++f.fails >= 5) { f.fails = 0; f.locked = Date.now() + 900e3; return out(200, { ok: false, error: "locked" }); } return out(200, { ok: false, error: "invalid_login" }); }
      f.fails = 0;
      return out(200, newDev(f.parent, body.p_label, pin.child, "pin"));
    }
    if (u.pathname.startsWith("/rest/v1/rpc/device_")) {
      const d = DB.devices.find((x) => x.token === body.p_token);
      if (u.pathname.endsWith("device_forget")) { DB.devices = DB.devices.filter((x) => x !== d); return out(204); }
      if (!d) return out(401, { message: "device_revoked" });
      const ok = (child) => DB.children.some((c) => c.id === child && c.parent_id === d.parent) && (!d.child_id || d.child_id === child);
      const kids = DB.children.filter((c) => c.parent_id === d.parent && (!d.child_id || c.id === d.child_id));
      if (u.pathname.endsWith("device_load")) {
        const ids = new Set(kids.map((c) => c.id)), xp = {};
        for (const a of DB.attempts) if (ids.has(a.child_id)) xp[a.child_id] = (xp[a.child_id] || 0) + a.xp;
        return out(200, { device: { id: d.id, label: d.label, child_id: d.child_id, method: d.method }, children: kids.map(({ parent_id, ...c }) => c),
          progress: [...DB.progress.values()].filter((r) => ids.has(r.child_id)).map(({ parent_id, ...r }) => r), xp });
      }
      if (u.pathname.endsWith("device_record_attempt")) { if (!ok(body.p_child)) return out(403, { message: "child_not_found" }); return out(...attempt(DB, d.parent, body, true)); }
      if (u.pathname.endsWith("device_attempts")) { if (!ok(body.p_child)) return out(403, { message: "child_not_found" }); return out(200, DB.attempts.filter((a) => a.child_id === body.p_child).slice().reverse().slice(0, body.p_limit || 200).map(({ t, parent_id, ...a }) => a)); }
      const k = body.p_key || "";
      const child = k.split(":")[1];
      if (u.pathname.endsWith("device_kv_get")) {
        if (!((DEVKEY.test(k) || /^screen:[0-9a-f-]{36}$/.test(k)) && ok(child))) return out(403, { message: "key_not_allowed" });
        return out(200, DB.kv.get(d.parent + "|" + k) ?? null);
      }
      if (u.pathname.endsWith("device_kv_set")) {
        const use = /^screen-use:([0-9a-f-]{36}):([0-9a-f-]{36})$/.exec(k);
        if (!((DEVKEY.test(k) && ok(child)) || (use && use[2] === d.id && ok(use[1])))) return out(403, { message: "key_not_allowed" });
        if (body.p_value == null) DB.kv.delete(d.parent + "|" + k); else DB.kv.set(d.parent + "|" + k, body.p_value);
        return out(204);
      }
    }
    const uidMaybe = TOK.get((req.headers.authorization || "").replace("Bearer ", ""));
    if (u.pathname === "/rest/v1/activities" && req.method === "GET") {
      const admin = uidMaybe && DB.admins.has(uidMaybe);
      return out(200, [...DB.activities.values()].filter((a) => a.published || admin).map(({ id, category, title, published, sort_order }) => ({ id, category, title, published, sort_order })));
    }
    const uid = TOK.get((req.headers.authorization || "").replace("Bearer ", ""));
    if (!uid) return out(401, { message: "JWT expired" });
    const eq = (k) => u.searchParams.get(k)?.replace(/^eq\./, "");
    if (u.pathname === "/rest/v1/children") {
      if (req.method === "GET") return out(200, DB.children.filter((c) => c.parent_id === uid));
      if (req.method === "POST") { const c = { ...body, id: randomUUID(), parent_id: uid, created_at: new Date().toISOString() }; DB.children.push(c); return out(201, [c]); }
      const c = DB.children.find((x) => x.id === eq("id") && x.parent_id === uid); // RLS: own rows only
      if (req.method === "PATCH") { if (!c) return out(200, []); Object.assign(c, body); return out(200, [c]); }
      if (req.method === "DELETE") { DB.children = DB.children.filter((x) => !(x.id === eq("id") && x.parent_id === uid)); return out(204); }
    }
    if (u.pathname === "/rest/v1/progress") {
      if (req.method === "GET") return out(200, [...DB.progress.values()].filter((r) => r.parent_id === uid));
      return out(403, { message: "permission denied for table progress" }); // writes only via record_attempt
    }
    if (u.pathname === "/rest/v1/rpc/record_attempt") return out(...attempt(DB, uid, body, true));
    if (u.pathname === "/rest/v1/rpc/import_trial_attempts") { // mirrors migration 0009
      const c = DB.children.find((x) => x.id === body.p_child && x.parent_id === uid);
      if (!c) return out(403, { message: "child_not_found" });
      if (Date.now() - Date.parse(c.created_at) > 3600e3 || DB.attempts.some((a) => a.child_id === c.id)) return out(403, { message: "import_not_allowed" });
      if (!Array.isArray(body.p_attempts) || body.p_attempts.length > 400) return out(400, { message: "import_too_large" });
      let imported = 0, skipped = 0;
      for (const e of body.p_attempts) {
        const [st] = attempt(DB, uid, { p_child: c.id, p_activity: e.activity, p_score: e.score, p_total: e.total, p_answers: e.answers }, false);
        if (st === 200) imported++; else skipped++;
      }
      return out(200, { imported, skipped, total_xp: DB.attempts.filter((a) => a.child_id === c.id).reduce((n, a) => n + a.xp, 0) });
    }
    if (u.pathname === "/rest/v1/child_stats") {
      const by = {};
      for (const a of DB.attempts.filter((a) => a.parent_id === uid)) by[a.child_id] = (by[a.child_id] || 0) + a.xp;
      return out(200, Object.entries(by).map(([child_id, xp]) => ({ child_id, xp })));
    }
    if (u.pathname === "/rest/v1/learning_attempts") {
      const child = eq("child_id");
      return out(200, DB.attempts.filter((a) => a.parent_id === uid && (!child || a.child_id === child)).slice().reverse().slice(0, Number(u.searchParams.get("limit") || 200)).map(({ t, parent_id, ...a }) => a));
    }
    if (u.pathname === "/rest/v1/rpc/delete_my_account") { // mirrors migration 0006: cascade everything the user owns
      for (const [email, e] of DB.users) if (e.user.id === uid) DB.users.delete(email);
      const kids = new Set(DB.children.filter((c) => c.parent_id === uid).map((c) => c.id));
      DB.children = DB.children.filter((c) => c.parent_id !== uid);
      for (const [k, r] of DB.progress) if (r.parent_id === uid || kids.has(r.child_id)) DB.progress.delete(k);
      DB.attempts = DB.attempts.filter((a) => a.parent_id !== uid);
      DB.favorites = DB.favorites.filter((f) => f.user_id !== uid);
      for (const k of [...DB.kv.keys()]) if (k.startsWith(uid + "|")) DB.kv.delete(k);
      DB.admins.delete(uid);
      for (const [t, id] of TOK) if (id === uid) TOK.delete(t);
      return out(204);
    }
    if (u.pathname === "/rest/v1/rpc/create_link_code") {
      if (!DB.children.some((c) => c.parent_id === uid)) return out(400, { message: "no_children" });
      const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      const code = Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
      DB.codes.push({ code, parent: uid, exp: Date.now() + 600e3 });
      return out(200, { code, expires_at: new Date(Date.now() + 600e3).toISOString() });
    }
    if (u.pathname === "/rest/v1/rpc/get_family_login") return out(200, { family_name: DB.families.find((f) => f.parent === uid)?.name ?? null, pins: DB.pins.filter((p) => p.parent === uid).map((p) => p.child) });
    if (u.pathname === "/rest/v1/rpc/set_family_name") {
      const name = String(body.p_name || "").trim().toLowerCase();
      DB.families = DB.families.filter((f) => f.parent !== uid || !name);
      if (!name) return out(200, { family_name: null });
      if (!/^[a-z0-9][a-z0-9-]{2,29}$/.test(name)) return out(400, { message: "invalid_family_name" });
      if (DB.families.some((f) => f.name === name && f.parent !== uid)) return out(409, { message: "family_name_taken" });
      const f = DB.families.find((x) => x.parent === uid);
      if (f) f.name = name; else DB.families.push({ parent: uid, name, fails: 0, locked: 0 });
      return out(200, { family_name: name });
    }
    if (u.pathname === "/rest/v1/rpc/set_child_pin") {
      if (!DB.children.some((c) => c.id === body.p_child && c.parent_id === uid)) return out(403, { message: "child_not_found" });
      DB.pins = DB.pins.filter((p) => p.child !== body.p_child);
      if (!body.p_pin) { DB.devices = DB.devices.filter((d) => !(d.child_id === body.p_child && d.method === "pin")); return out(204); }
      if (!/^\d{4}$/.test(body.p_pin) || /^(.)\1{3}$/.test(body.p_pin) || ["1234", "4321", "0123", "9876", "1212", "2580"].includes(body.p_pin)) return out(400, { message: "weak_pin" });
      if (DB.pins.some((p) => p.parent === uid && p.pin === body.p_pin)) return out(409, { message: "pin_in_use" });
      DB.pins.push({ parent: uid, child: body.p_child, pin: body.p_pin });
      return out(204);
    }
    if (u.pathname === "/rest/v1/rpc/list_child_devices") return out(200, DB.devices.filter((d) => d.parent === uid).map(({ token, parent, ...d }) => d));
    if (u.pathname === "/rest/v1/rpc/revoke_child_device") { DB.devices = DB.devices.filter((d) => !(d.id === body.p_id && d.parent === uid)); return out(204); }
    if (u.pathname === "/rest/v1/rpc/is_admin") return out(200, DB.admins.has(uid));
    if (u.pathname === "/rest/v1/activities" && req.method === "PATCH") {
      const a = DB.activities.get(eq("id"));
      if (!a || !DB.admins.has(uid)) return out(200, []); // RLS: no rows for non-admins
      DB.audit.unshift({ actor: uid, row_id: a.id, action: "UPDATE", old_value: { published: a.published }, new_value: { published: body.published }, created_at: new Date().toISOString() });
      Object.assign(a, body);
      return out(200, [a]);
    }
    if (u.pathname === "/rest/v1/rpc/admin_stats") {
      if (!DB.admins.has(uid)) return out(403, { message: "admin_only" });
      return out(200, { families: DB.users.size, children: DB.children.length, devices: (DB.devices || []).length, attempts_total: DB.attempts.length,
        active_families_7d: 1, active_children_7d: 1, new_families_7d: DB.users.size, daily: [{ day: "2026-12-28", attempts: DB.attempts.length, children: 1 }], categories: { games: DB.attempts.length } });
    }
    if (u.pathname === "/rest/v1/admin_audit") return out(200, DB.admins.has(uid) ? DB.audit : []);
    if (u.pathname === "/rest/v1/favorites") {
      if (req.method === "GET") return out(200, DB.favorites.filter((f) => f.user_id === uid));
      if (req.method === "POST") { if (!DB.favorites.some((f) => f.user_id === uid && f.item_type === body.item_type && f.item_id === body.item_id)) DB.favorites.push({ ...body, user_id: uid }); return out(201); }
      if (req.method === "DELETE") { DB.favorites = DB.favorites.filter((f) => !(f.user_id === uid && f.item_type === eq("item_type") && f.item_id === eq("item_id"))); return out(204); }
    }
    if (u.pathname === "/rest/v1/user_kv") {
      if (req.method === "GET" && u.searchParams.get("key")?.startsWith("like.")) {
        const pre = u.searchParams.get("key").slice(5).replace(/\*$/, "");
        return out(200, [...DB.kv.entries()].filter(([k]) => k.startsWith(uid + "|" + pre)).map(([k, value]) => ({ key: k.slice(uid.length + 1), value })));
      }
      if (req.method === "GET") { const v = DB.kv.get(uid + "|" + eq("key")); return out(200, v === undefined ? [] : [{ value: v }]); }
      if (req.method === "POST") { DB.kv.set(uid + "|" + body.key, body.value); return out(201); }
      if (req.method === "DELETE") {
        const like = u.searchParams.get("key")?.replace(/^like\./, "");
        for (const k of [...DB.kv.keys()]) {
          const key = k.slice(uid.length + 1);
          if (k.startsWith(uid + "|") && (like ? key.startsWith(like.replace(/\*$/, "")) : key === eq("key"))) DB.kv.delete(k);
        }
        return out(204);
      }
    }
    return out(404, { message: "not found " + u.pathname });
  });
  srv.db = DB;
  srv.makeAdmin = (email) => DB.admins.add(DB.users.get(email).user.id);
  srv.expireAll = () => TOK.clear();
  return new Promise((r) => srv.listen(port, "127.0.0.1", () => r(srv)));
}
