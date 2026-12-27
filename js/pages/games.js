import { mountTrail } from "../trail.js";
import { store } from "../store.js";
import { esc, starStr, starsFor, notFound, pick } from "../util.js";
import { GAMES, gameById, MEMORY_SETS } from "../data/games.js";
import { GAME_CATS } from "../data/games-more.js";
import { runQuiz, runMemory, memoryStars, showResult } from "../engine.js";
import { runMaze, mazeStars, runSudoku, sudokuStars, runRush, rushStars, runSimon, simonStars, mountFreePlay, runSlide, slideStars } from "../arcade.js";

export const gameAid = (gid, lv) => `game:${gid}:${lv}`;
const unlocked = (g, k) => k === 0 || store.starsOf(gameAid(g.id, k - 1)) > 0;
const TYPE_TAG = { maze: "🕹️ Interaktif", sudoku: "🕹️ Interaktif", rush: "⏱️ 60 saat", simon: "🎵 Muzik", slide: "🕹️ Interaktif", memory: "🃏 Kad" };
// creative shortcuts shown with the games (they live in Pensel Warna)
const CREATIVE = [
  { href: "#/pensel/colour-object", emoji: "🧸", title: "Studio Mewarna", desc: "Warna bebas atau ikut nombor", color: "#ffedd5" },
  { href: "#/pensel/lukis-cuaca", emoji: "🖌️", title: "Lukis Bebas", desc: "Kanvas & cop lukisan", color: "#ede9fe" },
  { href: "#/pensel/bentuk-warna", emoji: "🔷", title: "Warna Bentuk", desc: "Ikut arahan warna", color: "#fef9c3" },
];

/** Difficulty shown on cards, from the game's youngest target age (data in games.js). */
export const difficultyOf = (g) => { const a = parseInt(g.age, 10) || 5; return a <= 4 ? ["Mudah", "easy"] : a <= 6 ? ["Sederhana", "mid"] : ["Mencabar", "hard"]; };
const CAT_LABEL = Object.fromEntries(GAME_CATS.map(([k, l]) => [k, l]));
/** Status from the child's own stars: new / in progress / every level cleared. */
export function gameStatus(g) {
  const s = g.levels.reduce((n, _l, k) => n + store.starsOf(gameAid(g.id, k)), 0);
  const done = g.levels.filter((_l, k) => store.starsOf(gameAid(g.id, k)) > 0).length;
  return { s, done, max: g.levels.length * 3, pct: Math.round((done / g.levels.length) * 100), state: done === 0 ? "new" : done === g.levels.length ? "done" : "play" };
}
export function gameCard(g, { compact = false } = {}) {
  const st = gameStatus(g);
  const [dl, dk] = difficultyOf(g);
  const badge = st.state === "done" ? `<span class="gstate done">✓ Selesai</span>` : st.state === "play" ? `<span class="gstate play">${st.done}/${g.levels.length} tahap</span>` : `<span class="gstate new">Baharu</span>`;
  return `<a class="gtile${compact ? " compact" : ""}" href="#/games/${g.id}" style="--tile:${g.color}" aria-label="${esc(g.title)}: ${esc(g.desc)} Kesukaran ${dl}. ${st.done} daripada ${g.levels.length} tahap selesai.">
    <span class="gtop">${badge}${TYPE_TAG[g.type] ? `<span class="gtag">${TYPE_TAG[g.type]}</span>` : ""}</span>
    <span class="em" aria-hidden="true">${g.emoji}</span><span class="tt">${esc(g.title)}</span>
    ${compact ? "" : `<span class="ds">${esc(g.desc)}</span>`}
    <span class="gmeta"><span class="diff ${dk}">${dl}</span>${compact ? "" : `<span class="gcat">${esc((CAT_LABEL[g.cat] || "").replace(/^\S+\s/, ""))}</span>`}<span class="age">${esc(g.age || "")} thn</span></span>
    <span class="gfoot"><span class="gbar" aria-hidden="true"><i style="width:${st.pct}%"></i></span><span class="gstars">⭐ ${st.s}/${st.max}</span></span>
    <span class="gplay" aria-hidden="true">${st.state === "new" ? "▶ Main" : st.state === "done" ? "↻ Main lagi" : "▶ Sambung"}</span></a>`;
}

export function gamesList(el, _p, query = {}) {
  const cat = GAME_CATS.some(([k]) => k === query.cat) ? query.cat : "semua";
  const list = GAMES.filter((g) => store.isPublished(`game:${g.id}`));
  const shown = cat === "semua" ? list : list.filter((g) => g.cat === cat);
  const levels = list.reduce((n, g) => n + g.levels.length, 0);
  const got = list.reduce((n, g) => n + g.levels.reduce((s, _l, k) => s + store.starsOf(gameAid(g.id, k)), 0), 0);
  const counts = Object.fromEntries(GAME_CATS.map(([k]) => [k, k === "semua" ? list.length : list.filter((g) => g.cat === k).length + (k === "kreatif" ? CREATIVE.length : 0)]));
  el.innerHTML = `<div class="wrap page stack">
    <section class="hero-band games-hero">
      <div class="hb-copy">
        <span class="hb-eyebrow">🎮 Games Online</span>
        <h1>Main, fikir & menang bintang!</h1>
        <p><b>${list.length}</b> games · <b>${levels}</b> tahap · soalan baharu setiap kali main</p>
        <div class="hb-meter"><span>⭐ ${got} / ${levels * 3} bintang</span><div class="progress"><i style="width:${levels ? Math.round((got / (levels * 3)) * 100) : 0}%"></i></div></div>
      </div>
      <div class="hb-art" aria-hidden="true"><span>🎈</span><span>🧩</span><span>🎹</span><span>🌀</span></div>
    </section>
    <nav class="chips" aria-label="Kategori games">
      ${GAME_CATS.filter(([k]) => counts[k]).map(([k, label]) => `<a class="chip ${k === cat ? "on" : ""}" href="#/games${k === "semua" ? "" : `?cat=${k}`}" ${k === cat ? 'aria-current="true"' : ""}>${label} <small>${counts[k]}</small></a>`).join("")}
    </nav>
    <div class="grid game-grid">
      ${shown.map((g) => {
        return gameCard(g);
      }).join("")}
      ${cat === "kreatif" || cat === "semua" ? CREATIVE.map((c) => `<a class="gtile" href="${c.href}" style="--tile:${c.color}"><span class="gtag">🎨 Kreatif</span><span class="em">${c.emoji}</span><span class="tt">${esc(c.title)}</span><span class="ds">${esc(c.desc)}</span><span class="gmeta"><span class="age">👶 3–12 thn</span><span>Pensel Warna →</span></span></a>`).join("") : ""}
    </div>
    <a class="tile wide-tile" href="#/peta" style="--tile:#fce7f3"><span class="em">🗺️</span><span class="tt">Peta Kartun Pengembaraan →</span></a>
  </div>`;
}

export function gamePlay(el, { id }, query) {
  const g = gameById(id);
  if (!g || !store.isPublished(`game:${g.id}`)) return notFound(el, "#/games");
  const lvIdx = query.lv != null ? Number(query.lv) : null;
  if (lvIdx == null || !g.levels[lvIdx] || !unlocked(g, lvIdx)) return levelSelect(el, g);
  const view = document.createElement("div");
  view.className = "wrap page";
  view.style.maxWidth = "720px";
  el.replaceChildren(view);
  const lvl = g.levels[lvIdx];
  const actions = (stars) => {
    const a = [{ label: "🔁 Main lagi", cls: "sun", onClick: () => gamePlay(el, { id }, { lv: lvIdx }) }];
    if (g.levels[lvIdx + 1] && (stars > 0 || unlocked(g, lvIdx + 1))) a.push({ label: "Tahap seterusnya ➡️", cls: "lime", onClick: () => (location.hash = `/games/${id}?lv=${lvIdx + 1}`) });
    a.push({ label: "📋 Pilih tahap", cls: "ghost", onClick: () => (location.hash = `/games/${id}`) });
    return a;
  };
  const exit = () => (location.hash = `/games/${id}`);
  const t0 = Date.now();
  const finishStars = async (stars, message) => {
    const r = await store.record(gameAid(id, lvIdx), "games", { stars, durationMs: Date.now() - t0 });
    showResult(view, { earned: stars, newSticker: r.newSticker, saveFailed: r.saveFailed, xpGained: r.xpGained, totalXp: r.totalXp, message, actions: actions(stars) });
  };
  const head = `<h2 class="center game-title">${g.emoji} ${esc(g.title)} · <span>${esc(lvl.name)}</span></h2><div data-play></div>`;
  view.innerHTML = head;
  const play = view.querySelector("[data-play]");

  switch (g.type) {
    case "memory":
      return runMemory(play, {
        pairs: lvl.pairs, cols: lvl.cols, set: pick(MEMORY_SETS), onExit: exit,
        onDone: (moves, pairs, secs) => finishStars(memoryStars(moves, pairs), `Siap dalam <b>${moves}</b> langkah (${secs} saat).`),
      });
    case "maze":
      return runMaze(play, { size: lvl.size, onExit: exit, onDone: (moves, best) => finishStars(mazeStars(moves, best), `Sampai dalam <b>${moves}</b> langkah (jalan terpendek: ${best}).`) });
    case "sudoku":
      return runSudoku(play, { n: lvl.n, blanks: lvl.blanks, sym: lvl.sym, onExit: exit, onDone: (m) => finishStars(sudokuStars(m), m ? `Selesai dengan <b>${m}</b> kesilapan.` : "Selesai tanpa sebarang kesilapan! 🧠") });
    case "rush":
      return runRush(play, { gen: lvl.gen, goal: lvl.goal, onExit: exit, onDone: (score, wrong) => finishStars(rushStars(score, lvl.goal), `<b>${score}</b> belon betul · ${wrong} tersilap.`) });
    case "simon":
      return runSimon(play, { target: lvl.target, onExit: exit, onDone: (best, target) => finishStars(simonStars(best, target), `Kamu ingat <b>${best}</b> daripada ${target} not.`) });
    case "slide":
      return runSlide(play, { n: lvl.n, mix: lvl.mix, onExit: exit, onDone: (moves) => finishStars(slideStars(moves, lvl.mix), `Siap dalam <b>${moves}</b> langkah.`) });
    default:
      return runQuiz(play, {
        questions: lvl.gen(),
        onExit: exit,
        onDone: (score, total, answers, durationMs) => store.record(gameAid(id, lvIdx), "games", { score, total, answers, durationMs }),
        resultActions: (score, total) => actions(starsFor(score, total)),
      });
  }
}

function levelSelect(el, g) {
  const got = g.levels.reduce((n, _l, k) => n + store.starsOf(gameAid(g.id, k)), 0);
  el.innerHTML = `<div class="wrap page stack" style="max-width:860px">
    <div class="pagehead"><a class="back" href="#/games" aria-label="Kembali">←</a><h1>${g.emoji} ${esc(g.title)}</h1></div>
    <section class="game-intro" style="--tile:${g.color}">
      <span class="em" aria-hidden="true">${g.emoji}</span>
      <div><p>${esc(g.desc)}</p><p class="small muted">👶 ${esc(g.age || "")} tahun · ${g.levels.length} tahap · ⭐ ${got}/${g.levels.length * 3}. Dapatkan sekurang-kurangnya ⭐ untuk membuka tahap seterusnya.</p></div>
    </section>
    <div class="levels lvpath" style="--tile:${g.color}">
      ${g.levels.map((l, k) => {
        const ok = unlocked(g, k);
        const s = store.starsOf(gameAid(g.id, k));
        const cur = ok && !s && (k === 0 || store.starsOf(gameAid(g.id, k - 1)) > 0);
        return `<button class="level ${ok ? "" : "locked"} ${s ? "won" : ""} ${cur ? "cur" : ""}" data-k="${k}" style="--off:${[0, 1, 0, -1][k % 4]};--i:${k}" ${ok ? "" : 'aria-disabled="true"'} aria-label="Tahap ${k + 1}: ${esc(l.name)}${ok ? `, ${s} bintang` : ", berkunci"}">
          <div class="n">${ok ? k + 1 : "🔒"}</div><div class="nm">${esc(l.name)}</div><div class="st">${starStr(s)}</div></button>`;
      }).join("")}
    </div>
    ${g.type === "simon" ? `<div data-free></div>` : ""}
  </div>`;
  el.querySelectorAll(".level").forEach((b) => (b.onclick = () => {
    if (b.classList.contains("locked")) return;
    location.hash = `/games/${g.id}?lv=${b.dataset.k}`;
  }));
  const free = el.querySelector("[data-free]");
  if (free) mountFreePlay(free);
  const won = g.levels.findIndex((_l, k) => !store.starsOf(gameAid(g.id, k)));
  return mountTrail(el.querySelector(".lvpath"), ".level .n", { doneCount: won < 0 ? g.levels.length : won });
}
