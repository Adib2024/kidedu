// Kids Mode pages: Learning Journey ("Belajar") and the child's own profile ("Saya").
// Everything shown comes from the child's recorded progress; no personal details beyond nickname & avatar.
import { store, STICKERS, STARS_PER_STICKER } from "../store.js";
import { esc, toast, isSoundOn, setSound, stopSpeak } from "../util.js";
import { autoSpeakOn, setAutoSpeak } from "../engine.js";
import { mascot } from "../mascot.js";
import { levelInfo, levelTitle } from "../progression.js";
import { SUBJECTS, YEARS, gradeOf, gradeLabel, topics } from "../school/curriculum.js";
import { subjectProgress, nextTopic, chapterStars } from "./school.js";
import { SECTIONS, sectionProgress } from "../sections.js";
import { earnedBadges, BADGES } from "../badges.js";

const ring = (pct, color, label) => `<span class="ring" style="--p:${pct};--rc:${color}" role="img" aria-label="${label}"><b>${pct}%</b></span>`;

export function learnPage(el) {
  const c = store.activeChild;
  const g = gradeOf(c);
  const year = g || 1;
  const sec = (k) => SECTIONS.find((s) => s.key === k);
  const allStars = SUBJECTS.reduce((n, s) => n + subjectProgress(s.id, year).stars, 0);
  const allMax = SUBJECTS.reduce((n, s) => n + subjectProgress(s.id, year).max, 0);
  const others = [
    { k: "buku", d: "Cerita bersuara & kuiz" }, { k: "peta", d: "Pengembaraan stesen demi stesen" },
    { k: "pensel", d: "Surih huruf, nombor & mewarna" }, { k: "worksheet", d: "Lembaran untuk dicetak" },
  ];
  el.innerHTML = `<div class="wrap page stack">
    <section class="k-hero learn-hero">
      <div class="k-hero-art" aria-hidden="true">${mascot("think", 96, "bob")}</div>
      <div>
        <p class="k-eyebrow">🧭 Perjalanan Belajar</p>
        <h1>${g ? `${esc(gradeLabel(g))}` : "Prasekolah"}: jom teruskan!</h1>
        <p class="k-sub">${g ? `⭐ ${allStars} / ${allMax} bintang Sekolah tahun ini` : "Mula dengan buku cerita, pensel warna & games prasekolah — atau cuba Tahun 1."}</p>
        <div class="row" style="margin-top:10px">
          <a class="btn smart-btn" href="#/sekolah/pintar" data-smart>🧠 Latihan Pintar Pipi</a>
          <a class="btn ghost" href="#/sekolah/harian">🗓️ Cabaran Harian</a>
          <a class="btn ghost" href="#/sekolah/ulang-kaji">🔁 Ulang Kaji</a>
        </div>
      </div>
    </section>

    <div class="section-h"><h2>🎒 Sekolah · ${esc(gradeLabel(year))}</h2><a href="#/sekolah?t=${year}">Semua tahun →</a></div>
    <div class="journey">
      ${SUBJECTS.map((s, i) => {
        const p = subjectProgress(s.id, year), t = nextTopic(s.id, year);
        const started = chapterStars(s.id, year, t.id) > 0;
        return `<a class="jcard" href="#/sekolah/bab/${s.id}/${year}/${t.id}" style="--jc:${s.color};--ja:${s.accent};--i:${i}">
          <span class="jtop"><span class="jem" aria-hidden="true">${s.emoji}</span>${ring(p.pct, s.accent, `${s.title}: ${p.pct} peratus`)}</span>
          <b class="jt">${esc(s.title)}</b>
          <span class="jmeta">${p.started}/${p.total} bab dimulakan</span>
          <span class="jnext"><span>${started ? "Teruskan" : "Seterusnya"}:</span> ${t.emoji} ${esc(t.title)}</span>
          <span class="jgo" aria-hidden="true">▶</span></a>`;
      }).join("")}
    </div>

    <div class="section-h"><h2>✨ Lagi cara belajar</h2></div>
    <div class="grid lg">
      ${others.map(({ k, d }) => { const s = sec(k); const p = sectionProgress(s, c.id); return `<a class="tile row-tile" href="${s.href}" style="--tile:${s.color}"><span class="em">${s.emoji}</span><span><span class="tt" style="display:block">${esc(s.title)}</span><span class="ds">${d}${p != null ? ` · ⭐ ${p}` : ""}</span></span></a>`; }).join("")}
    </div>
    ${!g ? `<p class="small muted center">Darjah anak ditetapkan oleh ibu bapa dalam Profil Anak.</p>` : ""}
  </div>`;
}

export function mePage(el) {
  const c = store.activeChild;
  const rows = Object.values(store.progress[c.id] || {});
  const stars = store.totalStars(c.id);
  const L = levelInfo(store.xpOf(c.id));
  const badges = earnedBadges(rows, stars);
  const stick = store.stickerCount(c.id);
  el.innerHTML = `<div class="wrap page stack" style="max-width:900px">
    <section class="k-hero me-hero">
      <div class="me-av" aria-hidden="true">${esc(c.avatar || "🐼")}</div>
      <div>
        <p class="k-eyebrow">😊 Profil saya</p>
        <h1>${esc(c.name)}</h1>
        <p class="k-sub">🏅 Tahap ${L.level} · ${esc(levelTitle(L.level))}</p>
        <div class="progress xp" role="progressbar" aria-label="XP ke tahap seterusnya" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(L.pct)}"><i style="width:${L.pct}%"></i></div>
        <p class="small k-sub">${store.xpOf(c.id)} / ${L.next} XP</p>
      </div>
    </section>
    <div class="kstats">
      <a href="#/ganjaran" class="kstat" style="--k:#fff3c4"><span aria-hidden="true">⭐</span><b>${stars}</b><small>bintang</small></a>
      <a href="#/ganjaran" class="kstat" style="--k:#ffe0f0"><span aria-hidden="true">🎁</span><b>${stick}/${STICKERS.length}</b><small>pelekat</small></a>
      <a href="#/ganjaran" class="kstat" style="--k:#e0f2ff"><span aria-hidden="true">🏅</span><b>${badges.length}/${BADGES.length}</b><small>lencana</small></a>
      <a href="#/games" class="kstat" style="--k:#dcfce7"><span aria-hidden="true">🎮</span><b>${rows.filter((r) => r.stars > 0).length}</b><small>aktiviti berjaya</small></a>
    </div>
    <div class="card">
      <h2>🏅 Lencana terbaru</h2>
      ${badges.length ? `<div class="badge-row">${badges.slice(-6).reverse().map((b) => `<span class="badge-chip" title="${esc(b.desc)}"><i aria-hidden="true">${b.e}</i>${esc(b.name)}</span>`).join("")}</div>`
        : `<p class="muted">Belum ada lencana. Selesaikan satu aktiviti untuk dapat <b>🥇 Langkah Pertama</b>!</p>`}
      <p class="small muted" style="margin:10px 0 0">${STARS_PER_STICKER - (stars % STARS_PER_STICKER)} ⭐ lagi untuk pelekat seterusnya.</p>
    </div>
    ${store.children.length > 1 ? `<div class="card"><h2>👫 Tukar pemain</h2><div class="players">
      ${store.children.map((k) => `<button class="player ${k.id === c.id ? "on" : ""}" data-use="${k.id}" ${k.id === c.id ? 'aria-current="true"' : ""}><span aria-hidden="true">${esc(k.avatar || "🧒")}</span>${esc(k.name)}</button>`).join("")}
    </div></div>` : ""}
    <div class="card me-pipi"><div>${mascot("cheer", 110, "bob")}</div><div><h2>Pipi Panda</h2><p class="muted">Hias Pipi dengan aksesori dari Kedai Pipi menggunakan bintang kamu!</p><a class="btn" href="#/ganjaran">🛍️ Ke Kedai Pipi</a></div></div>
    <div class="card me-sound">
      <h2>🔊 Bunyi & suara</h2>
      <label class="switch"><input type="checkbox" data-me-speak ${autoSpeakOn() ? "checked" : ""}><span><b>Bacakan soalan untuk saya</b><small>Tutup = senyap. Tekan butang 🔊 pada soalan bila-bila masa untuk dengar.</small></span></label>
      <label class="switch"><input type="checkbox" data-me-sound ${isSoundOn() ? "checked" : ""}><span><b>Kesan bunyi</b><small>Bunyi betul/salah & sambutan</small></span></label>
    </div>
    ${store.device ? (() => { const d = store.deviceInfo() || {}; return `<div class="card device-card">
      <h2>📱 Peranti ini</h2>
      <p class="muted"><b>${esc(d.label || "Peranti anak")}</b> · ${d.method === "pin" ? "masuk dengan PIN" : "disambung dengan Kod Keluarga"}. Kemajuan disimpan dalam akaun keluarga.</p>
      <button class="btn ghost sm" data-unlink>🔌 Putuskan peranti ini</button>
    </div>`; })() : ""}
  </div>`;
  el.querySelector("[data-me-speak]").onchange = (e) => { setAutoSpeak(e.target.checked); if (!e.target.checked) stopSpeak(); toast(e.target.checked ? "Soalan akan dibacakan 🔊" : "Senyap 🔇"); };
  el.querySelector("[data-me-sound]").onchange = (e) => setSound(e.target.checked);
  const ul = el.querySelector("[data-unlink]");
  if (ul) ul.onclick = async () => {
    if (!ul.dataset.sure) { ul.dataset.sure = "1"; ul.textContent = "Tekan sekali lagi untuk putuskan (perlu kod baharu untuk masuk semula)"; return; }
    ul.disabled = true;
    await store.signOut();
    toast("Peranti diputuskan 🔌");
    location.hash = "/masuk-anak";
  };
  el.querySelectorAll("[data-use]").forEach((b) => (b.onclick = () => {
    if (b.dataset.use === c.id) return;
    store.setActiveChild(b.dataset.use);
    toast(`Hai, ${store.activeChild.name}! 👋`);
    location.hash = "/app";
  }));
}
