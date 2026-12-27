import test from "node:test";
import assert from "node:assert/strict";
import { installEnv } from "./_env.mjs";
installEnv();
const { weeklyNote } = await import("../../js/analytics.js");

const sum = (o) => ({ count: 0, prevCount: 0, starsEarned: 0, activeDays: 0, minutes: 0, ...o });

test("weekly note: no activity suggests a gentle start", () => {
  const l = weeklyNote({ name: "Aiman", sum: sum({}) });
  assert.match(l[0], /Aiman belum membuat aktiviti/);
  assert.equal(l.length, 2);
});

test("weekly note: counts, trend, strengths and the weakest family come from the data", () => {
  const l = weeklyNote({ name: "Aiman", sum: sum({ count: 12, prevCount: 8, starsEarned: 25, activeDays: 5, minutes: 64 }), streakNow: 3,
    strong: [{ family: "a" }, { family: "b" }, { family: "c" }], weak: [{ family: "w", wrong: 4, answered: 10 }], label: (f) => f.toUpperCase() });
  assert.match(l[0], /12 aktiviti .*\(4 lebih banyak .*25 bintang/);
  assert.match(l[1], /5 daripada 7 hari · 64 minit .*3 hari berturut-turut/);
  assert.equal(l[2], "Kekuatan: A, B.");
  assert.match(l[3], /Perlu latihan: W \(4 daripada 10/);
  assert.match(l[4], /Ulang Kaji/);
  const less = weeklyNote({ name: "A", sum: sum({ count: 2, prevCount: 5, activeDays: 1 }) });
  assert.match(less[0], /3 kurang daripada/);
  assert.match(less.at(-1), /sedikit setiap hari/);
});
