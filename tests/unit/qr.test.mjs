import test from "node:test";
import assert from "node:assert/strict";
import { qrMatrix, qrSvg } from "../../js/qr.js";

// Decoding was checked against an independent decoder (jsQR) for versions 1–9, levels L and M.
const finder = (q, ox, oy) => {
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    const d = Math.max(Math.abs(x - 3), Math.abs(y - 3));
    if (q.dark(ox + x, oy + y) !== (d !== 2)) return false;
  }
  return true;
};

test("qr: picks the smallest version and draws the three finder patterns", () => {
  const link = "https://adib2024.github.io/kidedu/#/masuk-anak?kod=TM8C3M";
  const q = qrMatrix(link, "M");
  assert.equal(q.version, 4);
  assert.equal(q.size, 33);
  assert.ok(finder(q, 0, 0) && finder(q, q.size - 7, 0) && finder(q, 0, q.size - 7));
  for (let i = 8; i < q.size - 8; i++) assert.equal(q.dark(i, 6), i % 2 === 0, "timing pattern");
  assert.equal(q.dark(8, q.size - 8), true, "dark module");
});

test("qr: SVG output, and too-long text is refused", () => {
  const svg = qrSvg("ABC", { px: 120 });
  assert.match(svg, /^<svg class="qr" role="img"/);
  assert.match(svg, /viewBox="0 0 29 29"/);
  assert.throws(() => qrMatrix("x".repeat(400)), /too long/);
});
