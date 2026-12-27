import test from "node:test";
import assert from "node:assert/strict";
import { installEnv } from "./_env.mjs";
installEnv();
const { planSmart, learningProfile, recentLevel, SMART_SIZE } = await import("../../js/school/smart.js");
const { topics, activityId } = await import("../../js/school/curriculum.js");

const NOW = Date.parse("2026-12-20T12:00:00Z");
const ago = (d, h = 0) => new Date(NOW - d * 864e5 - h * 36e5).toISOString();
const ans = (right, wrong) => [...Array(right).fill({ q: "x", a: "1", c: "1" }), ...Array(wrong).fill({ q: "x", a: "2", c: "1" })];
const sek = (topic, right, wrong, d = 1, subject = "mat", year = 3) =>
  ({ activity_id: `sek:${subject}-t${year}:${topic}-latihan`, category: "sekolah", answers: ans(right, wrong), created_at: ago(d), duration_ms: (right + wrong) * 20000 });
const total = (p) => p.review + p.slots.reduce((n, s) => n + s.n, 0);

test("a new child gets a full round of new chapters at medium level, with reasons", () => {
  const p = planSmart({ grade: 2, now: NOW });
  assert.equal(p.level, 1);
  assert.equal(total(p), SMART_SIZE);
  assert.ok(p.slots.some((s) => s.kind === "new"));
  for (const s of p.slots) { assert.ok(s.reason && s.title); assert.ok(topics(s.subject, s.year).some((t) => t.id === s.topic)); }
});

test("weak chapters and due review come first; struggling lowers the level and adds review", () => {
  const ts = topics("mat", 3);
  const attempts = [sek(ts[1].id, 2, 8), sek(ts[2].id, 3, 7), sek(ts[0].id, 9, 1)];
  const review = Array.from({ length: 6 }, (_, i) => ({ id: "r" + i, q: {}, box: 1, due: NOW - 1000 }));
  const p = planSmart({ grade: 3, attempts, reviewItems: review, now: NOW });
  assert.equal(p.level, 0, "27/30 wrong-ish → easy start");
  assert.equal(p.review, 4);
  const weak = p.slots.filter((s) => s.kind === "weak").map((s) => s.topic);
  assert.deepEqual(weak, [ts[1].id, ts[2].id]);
  assert.match(p.slots[0].reason, /8 daripada 10/);
  assert.equal(total(p), SMART_SIZE);
});

test("a child doing well starts hard and meets more new chapters", () => {
  const ts = topics("bm", 4);
  const attempts = [sek(ts[0].id, 10, 0, 1, "bm", 4), sek(ts[1].id, 10, 1, 2, "bm", 4)];
  const starsOf = (id) => (id === activityId("bm", 4, ts[0].id, "latihan") || id === activityId("bm", 4, ts[1].id, "latihan") ? 3 : 0);
  const p = planSmart({ grade: 4, attempts, starsOf, now: NOW });
  assert.equal(p.level, 2);
  assert.ok(p.slots.filter((s) => s.kind === "new").length >= 3);
  assert.ok(!p.slots.some((s) => s.kind === "new" && s.subject === "bm" && (s.topic === ts[0].id || s.topic === ts[1].id)));
  assert.equal(recentLevel([], NOW).level, 1);
});

test("learning profile uses only recorded data", () => {
  assert.equal(learningProfile([sek("a", 1, 1)], NOW), null);
  const attempts = [sek("tambah", 8, 2, 1), sek("tambah", 9, 1, 2), sek("ayat", 4, 6, 3, "bm"), sek("tambah", 5, 5, 9), sek("tambah", 5, 5, 10)];
  const p = learningProfile(attempts, NOW);
  assert.equal(p.count, 5);
  assert.deepEqual(p.subjects.map((s) => [s.id, s.accuracy, s.answered]), [["mat", 68, 40], ["bm", 40, 10]]);
  assert.equal(p.pace.secPerQ, 20);
  assert.equal(p.trend.now, 70); // 21/30 in the last 7 days
  assert.equal(p.trend.before, 50);
  assert.equal(p.trend.delta, 20);
  assert.ok(p.when.band && p.when.day);
});

test("trail path goes through every node centre", async () => {
  const { smoothPath } = await import("../../js/trail.js");
  const d = smoothPath([[10, 10], [50, 60], [20, 110]]);
  assert.match(d, /^M10 10 C.* 50 60 C.* 20 110$/);
  assert.equal(smoothPath([]), "");
});

test("badges: first look only records; later only new ones are celebrated; progress counts real rows", async () => {
  const { newBadges } = await import("../../js/celebrate.js");
  const { BADGES, badgeProgress } = await import("../../js/badges.js");
  assert.deepEqual(newBadges(null, ["first", "s10"]), []);
  assert.deepEqual(newBadges(["first"], ["first", "s10"]), ["s10"]);
  const rows = [{ activity_id: "game:bijak-sifir:0", category: "games", stars: 3 }, { activity_id: "buku:siput-laju", category: "buku", stars: 2 }];
  const by = (id) => BADGES.find((b) => b.id === id);
  assert.deepEqual(badgeProgress(by("s10"), rows, 5), [5, 10]);
  assert.deepEqual(badgeProgress(by("reader"), rows, 5), [1, 5]);
  assert.deepEqual(badgeProgress(by("math"), rows, 5), [1, 5]);
  assert.equal(badgeProgress(by("perfect"), rows, 5), null);
});
