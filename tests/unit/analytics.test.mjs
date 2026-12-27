import test from "node:test";
import assert from "node:assert/strict";

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { dailySeries, periodSummary, categoryProgress, strengths, minutesOf, attemptsCsv } = await import("../../js/analytics.js");
const st = await import("../../js/screentime.js");

const now = new Date("2026-12-26T04:00:00Z"); // 12:00 MYT
const at = (daysAgo, extra = {}) => ({ activity_id: "game:bijak-sifir:0", category: "games", stars: 2, duration_ms: 60000, created_at: new Date(now - daysAgo * 864e5).toISOString(), ...extra });

test("period summary counts only real attempts in each window", () => {
  const a = [at(0), at(1), at(1, { duration_ms: null }), at(8), at(20)];
  const s = periodSummary(a, 7, now);
  assert.equal(s.count, 3);
  assert.equal(s.prevCount, 1);
  assert.equal(s.minutes, 2, "untimed attempts add nothing");
  assert.equal(s.timed, 2);
  assert.equal(s.activeDays, 2);
  assert.equal(s.starsEarned, 6);
  assert.equal(periodSummary([], 7, now).count, 0);
});

test("daily series has one bar per day, oldest first, today last", () => {
  const d = dailySeries([at(0), at(0), at(2)], 7, now);
  assert.equal(d.length, 7);
  assert.equal(d[6].today, true);
  assert.equal(d[6].count, 2);
  assert.equal(d[4].count, 1);
  assert.equal(d.reduce((n, x) => n + x.count, 0), 3);
});

test("category progress and strengths come from best-star rows", () => {
  const rows = [{ activity_id: "game:bijak-sifir:0", category: "games", stars: 3 }, { activity_id: "game:bijak-sifir:1", category: "games", stars: 3 }, { activity_id: "buku:x", category: "buku", stars: 1 }];
  const c = categoryProgress(rows);
  assert.deepEqual(c.map((x) => [x.key, x.stars, x.max]), [["games", 6, 6], ["buku", 1, 3]]);
  assert.equal(strengths(rows)[0].family, "game:bijak-sifir");
  assert.equal(minutesOf([at(0), at(0)]), 2);
});

test("CSV export escapes quotes and has a header", () => {
  const csv = attemptsCsv([at(0, { answers: [], score: 4, total: 5 })], () => 'Bijak "Sifir"');
  assert.match(csv, /^\ufeff"Tarikh"/);
  assert.match(csv, /"Bijak ""Sifir"""/);
  assert.match(csv, /"4\/5"/);
});

test("screen-time limit is off by default; usage, remaining and parent extension", () => {
  assert.equal(st.remaining("c1"), null);
  st.setLimit("c1", 30);
  st.addUsage("c1", 20 * 60);
  assert.equal(st.remaining("c1"), 10 * 60);
  st.addUsage("c1", 15 * 60);
  assert.equal(st.remaining("c1"), 0, "never negative");
  st.extendToday("c1", 15);
  assert.equal(st.remaining("c1"), 10 * 60);
  st.setLimit("c1", 999);
  assert.equal(st.remaining("c1"), null, "unknown values switch the limit off");
});
