import { test } from "node:test";
import assert from "node:assert/strict";
import "./_env.mjs";

const { parseSilences, speechSegments } = await import("../../scripts/import-gemini-audio.mjs");
const { makeBatches, STYLE } = await import("../../scripts/gemini-script.mjs");

test("silencedetect log → speech segments between pauses", () => {
  const log = `[silencedetect @ 0x1] silence_start: 1.02\n[silencedetect @ 0x1] silence_end: 3.01 | silence_duration: 1.99
[silencedetect @ 0x1] silence_start: 4.0\n[silencedetect @ 0x1] silence_end: 6.0 | silence_duration: 2`;
  const sil = parseSilences(log);
  assert.deepEqual(sil, [[1.02, 3.01], [4, 6]]);
  assert.deepEqual(speechSegments(sil, 7.2), [[0, 1.02], [3.01, 4], [6, 7.2]]);
  // leading silence and a trailing blip shorter than minSpeech are not lines
  assert.deepEqual(speechSegments([[0, 0.5], [1.5, 3]], 3.05), [[0.5, 1.5]]);
});

test("Gemini batches: by group & language, small enough to record, existing clips skipped", () => {
  const texts = [
    ...Array.from({ length: 30 }, (_, i) => ({ key: `k${i}`, lang: "ms", text: `perkataan ${i}`, source: "Sekolah: BM T1 (dengar)" })),
    { key: "e1", lang: "en", text: "apple", source: "Sekolah: EN T1 (dengar)" },
    { key: "p1", lang: "ms", text: "Cemerlang!", source: "Keputusan" },
    { key: "q1", lang: "ms", text: "Berapakah 2 + 3?", source: "Sekolah: Mat T1" }, // ordinary prompt: not recorded
  ];
  const b = makeBatches(texts, new Set(["k0"]));
  assert.deepEqual(b.map((x) => x.id), ["01-teras-ms", "02-dengar-ms", "03-dengar-ms", "04-dengar-en"]);
  assert.equal(b[1].lines.length + b[2].lines.length, 29, "existing clip k0 left out");
  assert.ok(b.every((x) => x.lines.length <= 25));
  assert.ok(!b.some((x) => x.lines.some((l) => l.key === "q1")));
  assert.match(STYLE.ms, /Bahasa Melayu Malaysia/);
  assert.match(STYLE.ms, /2 saat/);
});
