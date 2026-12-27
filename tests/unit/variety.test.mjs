import test from "node:test";
import assert from "node:assert/strict";
import { installEnv } from "./_env.mjs";
installEnv();
const { SUBJECTS, YEARS, topics, roundFor } = await import("../../js/school/curriculum.js");
const { qKey, remix, fill, mcq } = await import("../../js/school/qkit.js");

const K = (q) => qKey(q) + (q.type === "match" ? JSON.stringify(q.pairs.map(String).sort()) : "");

test("every chapter offers enough distinct questions that replaying it is not the same round again", () => {
  const counts = [];
  for (const s of SUBJECTS) for (const y of YEARS) for (const t of topics(s.id, y)) {
    const seen = new Set();
    for (let i = 0; i < 120; i++) for (const q of roundFor(t, 10)) seen.add(K(q));
    counts.push([seen.size, `${s.id} T${y} ${t.id}`]);
  }
  counts.sort((a, b) => a[0] - b[0]);
  assert.ok(counts[0][0] >= 26, `weakest chapter: ${counts[0][1]} (${counts[0][0]})`);
  const under40 = counts.filter((c) => c[0] < 40).length;
  assert.ok(under40 <= 22, `${under40} chapters under 40 distinct questions`);
});

test("remix turns a blank into a true/false statement that is right exactly when the right word is shown", () => {
  const q = fill("Saya suka membaca ___ melukis.", "dan", ["tetapi", "kerana", "atau"], { explain: "dan — sama jenis." });
  let t = 0, f = 0;
  for (let i = 0; i < 200; i++) {
    const r = remix(q, { chance: 1 });
    assert.equal(r.type, "tf");
    const shown = /<mark class="tfw">(.*?)<\/mark>/.exec(r.prompt)[1];
    assert.equal(r.answer, shown === "dan" ? "Betul" : "Salah");
    if (r.answer === "Salah") { f++; assert.match(r.explain, /dan/); } else t++;
  }
  assert.ok(t > 50 && f > 50);
  const en = remix(mcq('The plural of "child" is…', "children", ["childs", "childes"], { lang: "en" }), { chance: 1 });
  assert.equal(en.type, "tf");
  assert.deepEqual(en.choices, ["True", "False"]);
  assert.match(en.prompt, /^True or false\? “The plural of "child" is <mark class="tfw">\w+<\/mark>\.”$/);
  const listen = { ...q, listen: "dan" };
  assert.equal(remix(listen, { chance: 1 }), listen, "listening questions are left alone");
});
