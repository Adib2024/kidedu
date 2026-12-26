// Interactive game engines for Games Online (non-quiz): maze, mini sudoku, balloon rush,
// melody memory (with a free-play xylophone) and the sliding puzzle.
// Every engine calls onDone(...) with its own result and leaves scoring (0–3 stars) to the *Stars helpers below.
import { esc, sfx, shuffle, pick, rnd, speak } from "./util.js";

const top = (extra = "") => `<div class="game-top"><button class="back" data-exit aria-label="Keluar">✖</button><div class="progress"><i style="width:0%"></i></div>${extra}</div>`;
const bindExit = (el, onExit, cleanup) => { el.querySelector("[data-exit]").onclick = () => { cleanup?.(); onExit?.(); }; };

// =====================================================================
// Maze — recursive backtracker; walls[y][x] = {n,e,s,w}
export function makeMaze(w, h) {
  const cells = Array.from({ length: h }, () => Array.from({ length: w }, () => ({ n: true, e: true, s: true, w: true, v: false })));
  const stack = [[0, 0]];
  cells[0][0].v = true;
  const D = [["n", 0, -1, "s"], ["e", 1, 0, "w"], ["s", 0, 1, "n"], ["w", -1, 0, "e"]];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = D.filter(([, dx, dy]) => cells[y + dy]?.[x + dx] && !cells[y + dy][x + dx].v);
    if (!nb.length) { stack.pop(); continue; }
    const [d, dx, dy, o] = pick(nb);
    cells[y][x][d] = false;
    cells[y + dy][x + dx][o] = false;
    cells[y + dy][x + dx].v = true;
    stack.push([x + dx, y + dy]);
  }
  return cells;
}
/** Length of the shortest path from (0,0) to (w-1,h-1). */
export function mazeShortest(cells) {
  const h = cells.length, w = cells[0].length;
  const dist = { "0,0": 0 }, q = [[0, 0]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [d, dx, dy] of [["n", 0, -1], ["e", 1, 0], ["s", 0, 1], ["w", -1, 0]]) {
      const k = `${x + dx},${y + dy}`;
      if (!cells[y][x][d] && dist[k] == null) { dist[k] = dist[`${x},${y}`] + 1; q.push([x + dx, y + dy]); }
    }
  }
  return dist[`${w - 1},${h - 1}`];
}
export const mazeStars = (moves, best) => (moves <= Math.ceil(best * 1.25) ? 3 : moves <= best * 2 ? 2 : 1);

export function runMaze(el, { size, onDone, onExit }) {
  const cells = makeMaze(size, size), best = mazeShortest(cells);
  const goal = pick(["🍎", "⭐", "🍯", "🎁", "🍩", "🏆"]);
  let x = 0, y = 0, moves = 0, done = false;
  const C = 10, W = size * C;
  const walls = [];
  cells.forEach((row, j) => row.forEach((c, i) => {
    const X = i * C, Y = j * C;
    if (c.n) walls.push(`M${X} ${Y}h${C}`);
    if (c.w) walls.push(`M${X} ${Y}v${C}`);
    if (j === size - 1 && c.s) walls.push(`M${X} ${Y + C}h${C}`);
    if (i === size - 1 && c.e) walls.push(`M${X + C} ${Y}v${C}`);
  }));
  el.innerHTML = `${top(`<span class="star-pill" data-moves>Langkah: 0</span>`)}
    <p class="center game-hint">Bawa 🐼 ke ${goal}! Guna anak panah, leret, atau butang di bawah.</p>
    <div class="maze-box"><svg class="maze" viewBox="-1 -1 ${W + 2} ${W + 2}" role="img" aria-label="Labirin ${size} kali ${size}">
      <path class="trail" d="M5 5" />
      <path class="walls" d="${walls.join("")}" />
      <text x="${W - C / 2}" y="${W - C / 2}" class="maze-goal">${goal}</text>
      <text x="${C / 2}" y="${C / 2}" class="maze-me" data-me>🐼</text>
    </svg></div>
    <div class="dpad" role="group" aria-label="Kawalan arah">
      <button class="btn" data-d="n" aria-label="Atas">⬆️</button>
      <button class="btn" data-d="w" aria-label="Kiri">⬅️</button><button class="btn" data-d="s" aria-label="Bawah">⬇️</button><button class="btn" data-d="e" aria-label="Kanan">➡️</button>
    </div>`;
  const me = el.querySelector("[data-me]"), trail = el.querySelector(".trail"), mv = el.querySelector("[data-moves]"), bar = el.querySelector(".progress i");
  const path = [[0, 0]];
  const step = (d) => {
    if (done || cells[y][x][d]) { if (!done) sfx("flip"); return; }
    const [dx, dy] = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }[d];
    x += dx; y += dy; moves++;
    path.push([x, y]);
    me.setAttribute("x", x * C + C / 2); me.setAttribute("y", y * C + C / 2);
    trail.setAttribute("d", "M" + path.map(([a, b]) => `${a * C + C / 2} ${b * C + C / 2}`).join("L"));
    mv.textContent = `Langkah: ${moves}`;
    bar.style.width = Math.min(100, ((x + y) / (2 * size - 2)) * 100) + "%";
    sfx("pop");
    if (x === size - 1 && y === size - 1) {
      done = true; cleanup(); sfx("right");
      setTimeout(() => el.isConnected && onDone(moves, best), 500);
    }
  };
  el.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => step(b.dataset.d)));
  const KEYS = { ArrowUp: "n", ArrowDown: "s", ArrowLeft: "w", ArrowRight: "e", w: "n", s: "s", a: "w", d: "e" };
  const onKey = (e) => { if (KEYS[e.key]) { e.preventDefault(); step(KEYS[e.key]); } };
  document.addEventListener("keydown", onKey);
  const box = el.querySelector(".maze-box");
  let sx = 0, sy = 0;
  box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "e" : "w") : (dy > 0 ? "s" : "n"));
  });
  function cleanup() { document.removeEventListener("keydown", onKey); }
  bindExit(el, onExit, cleanup);
}

// =====================================================================
// Mini sudoku (4×4 with 2×2 boxes, 6×6 with 2×3 boxes) — puzzles have exactly one solution.
const BOX = { 4: [2, 2], 6: [2, 3] };
const SYMS = {
  fruit: ["🍎", "🍌", "🍇", "🍊", "🍓", "🍉"], animal: ["🐱", "🐶", "🐰", "🐸", "🐼", "🐵"], num: ["1", "2", "3", "4", "5", "6"],
};
export function sudokuSolution(n) {
  const [bh, bw] = BOX[n];
  let g = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (bw * (r % bh) + Math.floor(r / bh) + c) % n));
  // shuffle digits, rows inside bands, bands, columns inside stacks, stacks
  const perm = shuffle([...Array(n).keys()]);
  g = g.map((row) => row.map((v) => perm[v]));
  const order = (size, groups) => shuffle([...Array(groups).keys()]).flatMap((b) => shuffle([...Array(size).keys()]).map((i) => b * size + i));
  const rows = order(bh, n / bh), cols = order(bw, n / bw);
  return rows.map((r) => cols.map((c) => g[r][c]));
}
const okAt = (g, n, r, c, v) => {
  const [bh, bw] = BOX[n];
  for (let i = 0; i < n; i++) if (g[r][i] === v || g[i][c] === v) return false;
  const r0 = r - (r % bh), c0 = c - (c % bw);
  for (let i = 0; i < bh; i++) for (let j = 0; j < bw; j++) if (g[r0 + i][c0 + j] === v) return false;
  return true;
};
function countSolutions(g, n, limit = 2) {
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c] == null) {
    let count = 0;
    for (let v = 0; v < n && count < limit; v++) if (okAt(g, n, r, c, v)) { g[r][c] = v; count += countSolutions(g, n, limit - count); g[r][c] = null; }
    return count;
  }
  return 1;
}
export function makeSudoku(n, blanks) {
  const sol = sudokuSolution(n);
  const puz = sol.map((r) => [...r]);
  let removed = 0;
  for (const k of shuffle([...Array(n * n).keys()])) {
    if (removed >= blanks) break;
    const r = Math.floor(k / n), c = k % n, keep = puz[r][c];
    puz[r][c] = null;
    if (countSolutions(puz.map((x) => [...x]), n) === 1) removed++;
    else puz[r][c] = keep;
  }
  return { sol, puz };
}
export const sudokuStars = (mistakes) => (mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1);

export function runSudoku(el, { n, blanks, sym = "num", onDone, onExit }) {
  const { sol, puz } = makeSudoku(n, blanks);
  const S = SYMS[sym].slice(0, n);
  const [bh, bw] = BOX[n];
  let sel = null, mistakes = 0, left = puz.flat().filter((v) => v == null).length;
  const total = left;
  el.innerHTML = `${top(`<span class="star-pill" data-mist>Silap: 0</span>`)}
    <p class="center game-hint">Pilih petak kosong, kemudian pilih simbol. Setiap baris, lajur & kotak tebal mesti ada semua simbol sekali.</p>
    <div class="sdk sdk-${n}" style="--n:${n}" role="grid">
      ${puz.map((row, r) => row.map((v, c) => `<button class="sdk-c ${v != null ? "given" : ""} ${(c + 1) % bw === 0 && c < n - 1 ? "br" : ""} ${(r + 1) % bh === 0 && r < n - 1 ? "bb" : ""}" data-r="${r}" data-c="${c}" ${v != null ? 'aria-disabled="true"' : ""} aria-label="Baris ${r + 1} lajur ${c + 1}">${v != null ? S[v] : ""}</button>`).join("")).join("")}
    </div>
    <div class="sdk-pal">${S.map((s, i) => `<button class="btn sdk-p" data-v="${i}">${s}</button>`).join("")}</div>`;
  const bar = el.querySelector(".progress i");
  el.querySelectorAll(".sdk-c:not(.given)").forEach((b) => (b.onclick = () => {
    if (b.classList.contains("ok")) return;
    el.querySelector(".sdk-c.sel")?.classList.remove("sel");
    b.classList.add("sel"); sel = b; sfx("flip");
  }));
  el.querySelectorAll(".sdk-p").forEach((p) => (p.onclick = () => {
    if (!sel) { el.querySelector(".sdk-c:not(.given):not(.ok)")?.click(); if (!sel) return; }
    const r = +sel.dataset.r, c = +sel.dataset.c, v = +p.dataset.v;
    if (sol[r][c] === v) {
      puz[r][c] = v; sel.textContent = S[v]; sel.classList.remove("sel"); sel.classList.add("ok"); sel = null; left--;
      sfx("right"); bar.style.width = ((total - left) / total) * 100 + "%";
      if (!left) setTimeout(() => el.isConnected && onDone(mistakes), 600);
      else el.querySelector(".sdk-c:not(.given):not(.ok)")?.click();
    } else {
      mistakes++; sfx("wrong");
      el.querySelector("[data-mist]").textContent = `Silap: ${mistakes}`;
      sel.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 });
    }
  }));
  el.querySelector(".sdk-c:not(.given)")?.click();
  bindExit(el, onExit);
}

// =====================================================================
// Balloon rush — answer as many questions as possible before the timer runs out.
export const rushStars = (score, goal) => (score >= goal[2] ? 3 : score >= goal[1] ? 2 : score >= goal[0] ? 1 : 0);
const BALLOON = ["#ff4fa3", "#3db6ff", "#7ccf2e", "#ffb020", "#8b5cf6", "#ff8a1f"];

export function runRush(el, { gen, seconds = 60, goal, onDone, onExit }) {
  let score = 0, wrong = 0, left = seconds * 10, timer = null, q = null, locked = false;
  const answers = [];
  el.innerHTML = `${top(`<span class="star-pill rush-score" data-score>🎈 0</span>`)}
    <div class="rush-goal small muted center">Sasaran: ⭐ ${goal[0]} · ⭐⭐ ${goal[1]} · ⭐⭐⭐ ${goal[2]}</div>
    <div class="card rush-card"><div class="rush-q" data-q></div><div class="rush-sky" data-sky></div></div>`;
  const bar = el.querySelector(".progress i"), qEl = el.querySelector("[data-q]"), sky = el.querySelector("[data-sky]"), sc = el.querySelector("[data-score]");
  bar.style.width = "100%";
  bar.parentElement.classList.add("timer");
  const next = () => {
    q = gen(); locked = false;
    qEl.innerHTML = `<div class="rush-prompt">${q.prompt}</div>${q.visual ? `<div class="rush-vis">${q.visual}</div>` : ""}`;
    sky.innerHTML = shuffle(q.options).map((o, k) => `<button class="balloon ${q.optCls || ""}" style="--b:${BALLOON[(k + score) % BALLOON.length]};--d:${(k * 0.35).toFixed(2)}s" data-v="${esc(o.value)}"><span>${o.label}</span></button>`).join("");
    sky.querySelectorAll(".balloon").forEach((b) => (b.onclick = () => hit(b)));
  };
  const hit = (b) => {
    if (locked || left <= 0) return;
    const ok = b.dataset.v === q.answer;
    answers.push({ q: String(q.say || q.prompt).replace(/<[^>]+>/g, "").slice(0, 80), a: b.dataset.v, c: q.answer });
    if (ok) {
      locked = true; score++; sc.textContent = `🎈 ${score}`; sfx("pop");
      b.classList.add("popped");
      setTimeout(() => el.isConnected && left > 0 && next(), 260);
    } else {
      wrong++; sfx("wrong"); left = Math.max(0, left - 20);
      b.classList.add("miss"); b.disabled = true;
    }
  };
  const tick = () => {
    left--;
    bar.style.width = (left / (seconds * 10)) * 100 + "%";
    if (left <= 100) bar.parentElement.classList.add("hurry");
    if (left <= 0) { stop(); sky.innerHTML = ""; qEl.innerHTML = `<div class="rush-prompt">⏰ Masa tamat!</div>`; setTimeout(() => el.isConnected && onDone(score, wrong, answers), 700); }
  };
  const stop = () => clearInterval(timer);
  // 3-2-1 countdown so the child is ready
  let c = 3;
  qEl.innerHTML = `<div class="rush-count">${c}</div>`;
  const cd = setInterval(() => {
    if (!el.isConnected) return clearInterval(cd);
    c--;
    if (c > 0) { qEl.innerHTML = `<div class="rush-count">${c}</div>`; sfx("flip"); return; }
    clearInterval(cd); sfx("right"); next(); timer = setInterval(() => (el.isConnected ? tick() : stop()), 100);
  }, 700);
  bindExit(el, onExit, () => { stop(); clearInterval(cd); });
}

// =====================================================================
// Xylophone: melody memory ("Ikut Rentak") and free play.
const NOTES = [["Do", 523.25, "#ef4444"], ["Re", 587.33, "#f97316"], ["Mi", 659.25, "#eab308"], ["Fa", 698.46, "#22c55e"], ["So", 783.99, "#06b6d4"], ["La", 880.0, "#3b82f6"], ["Ti", 987.77, "#8b5cf6"], ["Do'", 1046.5, "#ec4899"]];
let actx;
export function playNote(i, dur = 0.5) {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const t = actx.currentTime, f = NOTES[i][1];
    for (const [mult, vol] of [[1, 0.28], [4, 0.05]]) { // bright mallet: fundamental + a soft overtone
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine"; o.frequency.value = f * mult;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * (mult === 1 ? 1.6 : 0.5));
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur * 1.7);
    }
  } catch { /* audio unavailable */ }
}
const xyloHtml = (count) => `<div class="xylo" style="--k:${count}">${NOTES.slice(0, count).map(([n, , c], i) => `<button class="xbar" data-i="${i}" style="--c:${c};--h:${100 - i * 6}%" aria-label="Not ${n}"><span>${n}</span></button>`).join("")}</div>`;
const flash = (el, i, ms = 380) => { const b = el.querySelector(`.xbar[data-i="${i}"]`); if (!b) return; b.classList.add("lit"); playNote(i); setTimeout(() => b.classList.remove("lit"), ms); };

export const simonStars = (reached, target) => (reached >= target ? 3 : reached >= Math.ceil(target * 0.6) ? 2 : reached >= Math.ceil(target * 0.3) ? 1 : 0);

export function runSimon(el, { target, onDone, onExit }) {
  const keys = target <= 6 ? 5 : target <= 10 ? 6 : 8;
  const seq = [];
  let pos = 0, listening = false, best = 0, over = false;
  el.innerHTML = `${top(`<span class="star-pill" data-len>🎵 0/${target}</span>`)}
    <p class="center game-hint" data-msg>Dengar baik-baik…</p>${xyloHtml(keys)}
    <p class="center small muted">Ulang melodi dengan menekan bar yang sama mengikut urutan.</p>`;
  const msg = el.querySelector("[data-msg]"), len = el.querySelector("[data-len]"), bar = el.querySelector(".progress i");
  const round = () => {
    seq.push(rnd(0, keys - 1));
    pos = 0; listening = false;
    msg.textContent = "🎧 Dengar…";
    el.querySelector(".xylo").classList.add("busy");
    const gap = Math.max(380, 650 - seq.length * 20);
    seq.forEach((n, k) => setTimeout(() => el.isConnected && flash(el, n, gap * 0.7), 500 + k * gap));
    setTimeout(() => { if (!el.isConnected) return; listening = true; msg.textContent = "🙌 Giliran kamu!"; el.querySelector(".xylo").classList.remove("busy"); }, 500 + seq.length * gap);
  };
  const end = () => { over = true; listening = false; setTimeout(() => el.isConnected && onDone(best, target), 700); };
  el.querySelectorAll(".xbar").forEach((b) => (b.onclick = () => {
    if (!listening || over) return;
    const i = +b.dataset.i;
    flash(el, i, 250);
    if (i !== seq[pos]) { sfx("wrong"); msg.textContent = `Alamak! Kamu berjaya ${best} not.`; return end(); }
    pos++;
    if (pos === seq.length) {
      best = seq.length; listening = false;
      len.textContent = `🎵 ${best}/${target}`; bar.style.width = (best / target) * 100 + "%";
      if (best >= target) { msg.textContent = "🎉 Hebat! Melodi lengkap!"; return end(); }
      msg.textContent = "👏 Betul!";
      setTimeout(() => el.isConnected && round(), 800);
    }
  }));
  setTimeout(() => el.isConnected && round(), 400);
  bindExit(el, onExit, () => { over = true; });
}

/** Free-play xylophone with a few songs to follow (no scoring). */
const SONGS = [
  ["Bintang Kecil", [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0]],
  ["Do Re Mi", [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0]],
  ["Lompat Katak", [0, 2, 4, 2, 0, 2, 4, 7, 4, 2, 0]],
];
export function mountFreePlay(el) {
  el.innerHTML = `<div class="card free-xylo"><h3>🎹 Main Bebas</h3><p class="small muted">Cipta lagu sendiri, atau tekan sebuah lagu dan ikut bar yang menyala.</p>
    ${xyloHtml(8)}<div class="row" style="justify-content:center;margin-top:10px">${SONGS.map(([t], k) => `<button class="btn sm ghost" data-song="${k}">▶️ ${esc(t)}</button>`).join("")}</div></div>`;
  el.querySelectorAll(".xbar").forEach((b) => (b.onclick = () => flash(el, +b.dataset.i, 250)));
  el.querySelectorAll("[data-song]").forEach((b) => (b.onclick = () => {
    const [t, notes] = SONGS[+b.dataset.song];
    speak(t);
    notes.forEach((n, k) => setTimeout(() => el.isConnected && flash(el, n, 300), 600 + k * 420));
  }));
}

// =====================================================================
// Sliding puzzle — scrambled by legal moves from the solved board, so it is always solvable.
export function scramble(n, mix) {
  const b = [...Array(n * n).keys()].map((i) => (i + 1) % (n * n)); // 1..n²-1, 0 = blank at the end
  let blank = n * n - 1, prev = -1;
  for (let k = 0; k < mix; k++) {
    const r = Math.floor(blank / n), c = blank % n;
    const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && x >= 0 && y < n && x < n).map(([y, x]) => y * n + x).filter((i) => i !== prev);
    const t = pick(nb);
    [b[blank], b[t]] = [b[t], b[blank]];
    prev = blank; blank = t;
  }
  if (b.every((v, i) => v === (i + 1) % (n * n))) return scramble(n, mix + 1);
  return b;
}
export const slideStars = (moves, mix) => (moves <= mix * 1.5 ? 3 : moves <= mix * 3 ? 2 : 1);
const TILE = ["#ff8cc6", "#ffb020", "#7ccf2e", "#3db6ff", "#a78bfa", "#ff8a1f", "#22c55e", "#ec4899", "#06b6d4", "#f43f5e", "#84cc16", "#6366f1", "#eab308", "#14b8a6", "#d946ef"];

export function runSlide(el, { n, mix, onDone, onExit }) {
  const b = scramble(n, mix);
  let moves = 0, done = false;
  el.innerHTML = `${top(`<span class="star-pill" data-moves>Langkah: 0</span>`)}
    <p class="center game-hint">Tekan jubin di sebelah petak kosong untuk menggelongsor. Susun 1 hingga ${n * n - 1}!</p>
    <div class="slide" style="--n:${n}" data-board></div>`;
  const board = el.querySelector("[data-board]"), mv = el.querySelector("[data-moves]"), bar = el.querySelector(".progress i");
  const draw = () => {
    board.innerHTML = b.map((v, i) => v ? `<button class="tile-s ${v === i + 1 ? "home" : ""}" data-i="${i}" style="--t:${TILE[(v - 1) % TILE.length]}">${v}</button>` : `<span class="tile-s blank"></span>`).join("");
    board.querySelectorAll("button").forEach((t) => (t.onclick = () => move(+t.dataset.i)));
    bar.style.width = (b.filter((v, i) => v && v === i + 1).length / (n * n - 1)) * 100 + "%";
  };
  const move = (i) => {
    if (done) return;
    const z = b.indexOf(0);
    const adj = (Math.abs(i - z) === 1 && Math.floor(i / n) === Math.floor(z / n)) || Math.abs(i - z) === n;
    if (!adj) { sfx("flip"); return; }
    [b[i], b[z]] = [b[z], b[i]];
    moves++; mv.textContent = `Langkah: ${moves}`; sfx("pop"); draw();
    if (b.every((v, k) => v === (k + 1) % (n * n))) { done = true; sfx("right"); setTimeout(() => el.isConnected && onDone(moves, mix), 600); }
  };
  draw();
  bindExit(el, onExit);
}
