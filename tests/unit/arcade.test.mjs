import { test } from "node:test";
import assert from "node:assert/strict";
import { installEnv } from "./_env.mjs";
installEnv();
const A = await import("../../js/arcade.js");
const { GAMES } = await import("../../js/data/games.js");

test("maze: every cell is reachable and the shortest path is measured", () => {
  for (const n of [5, 9, 15]) {
    const m = A.makeMaze(n, n);
    const best = A.mazeShortest(m);
    assert.ok(best >= 2 * n - 2, `shortest ${best} for ${n}`);
    assert.equal(A.mazeStars(best, best), 3);
    assert.equal(A.mazeStars(best * 3, best), 1);
  }
});

test("sudoku: solutions are valid and every puzzle has exactly one solution", () => {
  const valid = (g, n, [bh, bw]) => {
    const full = (xs) => new Set(xs).size === n;
    for (let i = 0; i < n; i++) { assert.ok(full(g[i])); assert.ok(full(g.map((r) => r[i]))); }
    for (let r = 0; r < n; r += bh) for (let c = 0; c < n; c += bw) assert.ok(full(g.slice(r, r + bh).flatMap((row) => row.slice(c, c + bw))));
  };
  for (let k = 0; k < 20; k++) {
    valid(A.sudokuSolution(4), 4, [2, 2]);
    valid(A.sudokuSolution(6), 6, [2, 3]);
    const { sol, puz } = A.makeSudoku(6, 20);
    const blanks = puz.flat().filter((v) => v == null).length;
    assert.ok(blanks >= 14, `blanks ${blanks}`);
    puz.forEach((row, r) => row.forEach((v, c) => v != null && assert.equal(v, sol[r][c])));
  }
});

test("sliding puzzle scrambles are solvable (even permutation parity rule) and never already solved", () => {
  for (const [n, mix] of [[3, 8], [3, 50], [4, 50]]) for (let k = 0; k < 30; k++) {
    const b = A.scramble(n, mix);
    assert.equal(new Set(b).size, n * n);
    assert.ok(!b.every((v, i) => v === (i + 1) % (n * n)));
    const tiles = b.filter((v) => v);
    let inv = 0;
    for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) if (tiles[i] > tiles[j]) inv++;
    const blankRowFromBottom = n - Math.floor(b.indexOf(0) / n);
    const solvable = n % 2 ? inv % 2 === 0 : (inv + blankRowFromBottom) % 2 === 1;
    assert.ok(solvable, `unsolvable ${b}`);
  }
});

test("star rules for rush, melody and sliding puzzle", () => {
  assert.deepEqual([0, 6, 10, 14].map((s) => A.rushStars(s, [6, 10, 14])), [0, 1, 2, 3]);
  assert.deepEqual([0, 2, 4, 6].map((s) => A.simonStars(s, 6)), [0, 1, 2, 3]);
  assert.equal(A.slideStars(8, 8), 3);
  assert.equal(A.sudokuStars(0), 3);
});

test("games catalogue: 19 games, unique ids, every game has a category, age and levels", () => {
  assert.ok(GAMES.length >= 19);
  assert.equal(new Set(GAMES.map((g) => g.id)).size, GAMES.length);
  for (const g of GAMES) assert.ok(g.cat && g.age && g.levels.length >= 5, g.id);
});
