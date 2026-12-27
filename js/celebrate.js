// Celebrations for real achievements: a badge earned shows a medal moment (after any level-up moment).
// Only earned rewards are celebrated — no random prizes, no "come back or lose it" pressure.
import { esc, sfx, confetti, speak } from "./util.js";
import { mascot } from "./mascot.js";
import { BADGES } from "./badges.js";

const KEY = (id) => `ppl_badges_seen:${id}`;
const read = (id) => { try { return JSON.parse(localStorage.getItem(KEY(id)) || "null"); } catch { return null; } };
const write = (id, ids) => { try { localStorage.setItem(KEY(id), JSON.stringify(ids)); } catch {} };

/** Which badges are new since last time (pure; exported for tests). The first look only records. */
export function newBadges(seen, earnedIds) {
  if (!Array.isArray(seen)) return [];
  return earnedIds.filter((id) => !seen.includes(id));
}

export function badgeCelebrate(b) {
  document.querySelector(".lvlup.badge-up")?.remove();
  const box = document.createElement("div");
  box.className = "lvlup badge-up";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", `Lencana baharu: ${b.name}`);
  box.innerHTML = `<div class="lvlup-card">
      <div class="lvlup-rays" aria-hidden="true"></div>
      <p class="lvlup-k">LENCANA BAHARU!</p>
      <div class="medal" aria-hidden="true"><span class="medal-ribbon"></span><span class="medal-face">${b.e}</span></div>
      <p class="lvlup-t">${esc(b.name)}</p>
      <p class="medal-d">${esc(b.desc)}</p>
      <div class="medal-pipi" aria-hidden="true">${mascot("cheer", 70, "bob")}</div>
      <button class="btn big" data-lvl-ok>Hebat! 🏅</button>
    </div>`;
  document.body.appendChild(box);
  sfx("win"); confetti(50, [b.e, "⭐", "✨", "🏅"]);
  speak(`Tahniah! Lencana ${b.name}`);
  const close = () => { box.classList.add("out"); setTimeout(() => box.remove(), 250); document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape" || e.key === "Enter") close(); };
  box.addEventListener("click", close);
  document.addEventListener("keydown", onKey);
  box.querySelector("[data-lvl-ok]").focus();
}

/** Watch the store: when the active child earns a badge, celebrate it once (queued after other pop-ups). */
export function watchBadges(store) {
  let queue = [], timer = null;
  const next = () => {
    timer = null;
    if (!queue.length) return;
    if (document.querySelector(".lvlup")) { timer = setTimeout(next, 600); return; } // wait for the level-up moment
    badgeCelebrate(queue.shift());
    if (queue.length) timer = setTimeout(next, 900);
  };
  store.on(() => {
    const c = store.activeChild;
    if (!c) return;
    const rows = Object.values(store.progress[c.id] || {});
    const earned = BADGES.filter((b) => b.test(rows, store.totalStars(c.id))).map((b) => b.id);
    const seen = read(c.id);
    const fresh = newBadges(seen, earned);
    if (!Array.isArray(seen) || fresh.length) write(c.id, [...new Set([...(seen || []), ...earned])]);
    if (!fresh.length || !document.body.classList.contains("mode-kids")) return;
    queue.push(...fresh.map((id) => BADGES.find((b) => b.id === id)));
    if (!timer) timer = setTimeout(next, 1800); // let the result screen appear first
  });
}
