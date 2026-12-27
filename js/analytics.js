// Parent analytics — pure functions over the child's REAL recorded data (attempts + progress).
// Nothing here estimates or invents a score: every number is a count, sum or ratio of stored records.
import { mytDay } from "./progression.js";
import { familyOf } from "./progression.js";
import { GAMES } from "./data/games.js";

const DAY = 864e5;
const HARI = ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"];
const shift = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);

/** Minutes of recorded play (attempts that carry a duration; older/untimed activities count 0). */
export const minutesOf = (attempts) => Math.round(attempts.reduce((s, a) => s + (Number(a.duration_ms) || 0), 0) / 60000);

/** Attempts whose Malaysian calendar day lies in [from, to] (YYYY-MM-DD, inclusive). */
export const between = (attempts, from, to) => attempts.filter((a) => { const d = mytDay(a.created_at); return d >= from && d <= to; });

/** One entry per day for the last `days` days, oldest first: { day, label, count, minutes, stars }. */
export function dailySeries(attempts, days = 7, now = new Date()) {
  const today = mytDay(now);
  const by = new Map();
  for (const a of attempts) {
    const d = mytDay(a.created_at);
    const e = by.get(d) || { count: 0, ms: 0, stars: 0 };
    e.count++; e.ms += Number(a.duration_ms) || 0; e.stars += a.stars || 0;
    by.set(d, e);
  }
  return Array.from({ length: days }, (_, i) => {
    const day = shift(today, i - days + 1);
    const e = by.get(day) || { count: 0, ms: 0, stars: 0 };
    const wd = new Date(day + "T00:00:00Z").getUTCDay();
    return { day, label: days <= 7 ? HARI[wd] : day.slice(8), count: e.count, minutes: Math.round(e.ms / 60000), stars: e.stars, today: day === today };
  });
}

/** Summary for a window of `days` ending today, plus the same-length window before it (for "vs last week"). */
export function periodSummary(attempts, days = 7, now = new Date()) {
  const to = mytDay(now), from = shift(to, -(days - 1));
  const prevTo = shift(from, -1), prevFrom = shift(prevTo, -(days - 1));
  const cur = between(attempts, from, to), prev = between(attempts, prevFrom, prevTo);
  const activeDays = new Set(cur.map((a) => mytDay(a.created_at))).size;
  return {
    from, to, days,
    count: cur.length, prevCount: prev.length,
    minutes: minutesOf(cur), prevMinutes: minutesOf(prev),
    starsEarned: cur.reduce((s, a) => s + (a.stars || 0), 0),
    activeDays, consistency: Math.round((activeDays / days) * 100),
    timed: cur.filter((a) => a.duration_ms).length,
  };
}

/** Stars per category from progress rows: [{ key, activities, stars, max, pct }]. */
export function categoryProgress(rows, keys = ["sekolah", "games", "peta", "buku", "pensel"]) {
  return keys.map((key) => {
    const rr = rows.filter((r) => r.category === key);
    const stars = rr.reduce((s, r) => s + (r.stars || 0), 0);
    return { key, activities: rr.length, stars, max: rr.length * 3, pct: rr.length ? Math.round((stars / (rr.length * 3)) * 100) : 0 };
  }).filter((c) => c.activities);
}

/** Families the child does well in: at least 2 activities, average best ≥ 2.5 stars. */
export function strengths(rows, max = 4) {
  const by = new Map();
  for (const r of rows) {
    if (r.category === "rutin") continue;
    const f = familyOf(r.activity_id);
    const e = by.get(f) || { family: f, n: 0, stars: 0 };
    e.n++; e.stars += r.stars || 0;
    by.set(f, e);
  }
  return [...by.values()].filter((e) => e.n >= 2 && e.stars / e.n >= 2.5).sort((a, b) => b.stars / b.n - a.stars / a.n || b.n - a.n).slice(0, max)
    .map((e) => ({ ...e, avg: Math.round((e.stars / e.n) * 10) / 10 }));
}

/** Per game: levels with at least one star / levels available. Only games the child has started. */
export function gameCompletion(starsOf) {
  return GAMES.map((g) => {
    const done = g.levels.filter((_l, k) => starsOf(`game:${g.id}:${k}`) > 0).length;
    return { id: g.id, title: g.title, emoji: g.emoji, done, total: g.levels.length, pct: Math.round((done / g.levels.length) * 100) };
  }).filter((g) => g.done > 0).sort((a, b) => b.pct - a.pct);
}

/** CSV of attempts for download (Excel-friendly, UTF-8 BOM). `label(id)` names each activity. */
export function attemptsCsv(attempts, label) {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Tarikh", "Masa", "Aktiviti", "Kategori", "Markah", "Bintang", "XP", "Minit"];
  const lines = attempts.map((a) => {
    const d = new Date(a.created_at);
    return [mytDay(a.created_at), d.toLocaleTimeString("ms-MY", { hour: "2-digit", minute: "2-digit" }), label(a.activity_id), a.category,
      a.answers ? `${a.score}/${a.total}` : "", a.stars ?? "", a.xp ?? "", a.duration_ms ? Math.round(a.duration_ms / 6000) / 10 : ""].map(q).join(",");
  });
  return "\ufeff" + [head.map(q).join(","), ...lines].join("\r\n");
}

/**
 * A short, shareable weekly note for parents — plain sentences built only from recorded data.
 * `sum` = periodSummary(attempts, 7); `strong` = strengths(rows); `weak` = weakSpots(attempts); label(fam) → name.
 */
export function weeklyNote({ name, sum, strong = [], weak = [], streakNow = 0, label = (f) => f }) {
  const lines = [];
  if (!sum.count) {
    lines.push(`${name} belum membuat aktiviti dalam 7 hari lepas.`);
    lines.push("Cadangan: mulakan dengan 10 minit sehari — cabaran harian di halaman Utama sesuai untuk permulaan.");
    return lines;
  }
  const diff = sum.count - sum.prevCount;
  const trend = !sum.prevCount ? "" : diff > 0 ? ` (${diff} lebih banyak daripada minggu sebelumnya)` : diff < 0 ? ` (${-diff} kurang daripada minggu sebelumnya)` : " (sama seperti minggu sebelumnya)";
  lines.push(`${name} menyelesaikan ${sum.count} aktiviti dalam 7 hari lepas${trend}, dan memperoleh ${sum.starsEarned} bintang.`);
  lines.push(`Aktif ${sum.activeDays} daripada 7 hari${sum.minutes ? ` · ${sum.minutes} minit belajar direkod` : ""}${streakNow >= 2 ? ` · 🔥 ${streakNow} hari berturut-turut` : ""}.`);
  if (strong.length) lines.push(`Kekuatan: ${strong.slice(0, 2).map((s) => label(s.family)).join(", ")}.`);
  if (weak.length) {
    const w = weak[0];
    lines.push(`Perlu latihan: ${label(w.family)} (${w.wrong} daripada ${w.answered} jawapan salah dalam 14 hari).`);
    lines.push("Cadangan: buka Ulang Kaji atau Pipi Pintar — soalan yang pernah salah akan diulang.");
  } else if (sum.activeDays < 4) {
    lines.push("Cadangan: cuba sedikit setiap hari — belajar 10 minit sehari lebih berkesan daripada sekali gus.");
  } else {
    lines.push("Cadangan: teruskan! Cuba bab baharu atau naikkan tahap kesukaran.");
  }
  return lines;
}
