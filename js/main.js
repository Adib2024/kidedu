// App shell: router, layout, auth pages, hub, children, rewards, report, settings.
import { store, STICKERS, STARS_PER_STICKER } from "./store.js";
import { watchBadges } from "./celebrate.js";
import { $, esc, toast, stopSpeak, speak, confirmBox, modal, isSoundOn, setSound, todayKey, notFound, safeNext, confetti, sfx } from "./util.js";
import { autoSpeakOn, setAutoSpeak } from "./engine.js";
import { SECTIONS, sectionProgress, searchTopics } from "./sections.js";
import { levelInfo, levelTitle, dailyMissions, weeklyProgress, recommendations, weakSpots, familyOf, streak } from "./progression.js";
import { mascot } from "./mascot.js";
import { islandMap, buddy, buddyFor, treasureIsland } from "./art.js";
import { installCard, bindInstall, installMode } from "./install.js";
import { loadClips } from "./voice.js";
import { SLOTS, ITEMS, itemById, loadShop, balance, buyItem, toggleWear, applyOutfit, outfitLayers } from "./shop.js";
import { GAMES } from "./data/games.js";
import { MAPS } from "./data/maps.js";
import { BOOKS } from "./data/books.js";
import { landing } from "./pages/landing.js";
import { gamesList, gamePlay, gameCard, gameStatus } from "./pages/games.js";
import { GAME_CATS } from "./data/games-more.js";
import { mapsList, mapView } from "./pages/maps.js";
import { booksList, bookRead } from "./pages/books.js";
import { worksheetList, worksheetView } from "./pages/worksheets.js";
import { penselList, penselView } from "./pages/pensel.js";
import { ibuList, ibuView } from "./pages/ibu.js";
import { plannerList, plannerView } from "./pages/planner.js";
import { tipsList, tipsView } from "./pages/tips.js";
import { privacyPage } from "./pages/privacy.js";
import { schoolHome, schoolChapter, schoolPlay, schoolReview, schoolSmart, schoolDaily, schoolPrint, nextTopic, subjectProgress, chapterStars } from "./pages/school.js";
import { schoolReport, schoolReportHtml } from "./school/report.js";
import { loadReview } from "./school/review.js";
import { SUBJECTS, gradeOf, gradeLabel, parseActivity, subjectById, topicById, STAGES, REVIEW_ID, DAILY_FAMILY } from "./school/curriculum.js";
import { activityLabel, familyLabel } from "./labels.js";
import { BADGES, earnedBadges, badgeProgress } from "./badges.js";
import { remaining, usedToday, extendToday, limitOf, startTracker, fmtMin } from "./screentime.js";
import { learnPage, mePage } from "./pages/kids.js";
import { parentHome, controlsPage, barChart, downloadCsv } from "./pages/parent.js";
import { periodSummary, dailySeries } from "./analytics.js";
import { openFeedback, fabHtml, revealFab, feedbackAdminPage, feedbackBackend } from "./feedback.js";
import { makeChallenge, checkAnswer, gateEnabled, setGateEnabled, parentOk, markParent, closeGate, LOCK_AFTER, LOCK_MS } from "./gate.js";

const app = document.getElementById("app");
let cleanup = null;

// ---------------------------------------------------------------- routes
const routes = [
  ["/", landing, { shell: false }],
  ["/masuk", loginPage, { shell: false }],
  ["/masuk-anak", childLoginPage, { shell: false }],
  ["/daftar", signupPage, { shell: false }],
  ["/lupa", forgotPage, { shell: false }],
  ["/privasi", privacyPage, { shell: false }],
  ["/kata-laluan-baru", newPasswordPage, { shell: false, auth: true }],
  ["/app", hubPage, { auth: true, child: true, nav: "home" }],
  ["/belajar", learnPage, { auth: true, child: true, nav: "learn" }],
  ["/saya", mePage, { auth: true, child: true, nav: "me" }],
  ["/ibubapa", parentHome, { auth: true, parent: true, nav: "dash" }],
  ["/kawalan", controlsPage, { auth: true, parent: true, nav: "controls" }],
  ["/anak", childrenPage, { auth: true, parent: true, nav: "kids" }],
  ["/ganjaran", rewardsPage, { auth: true, child: true, nav: "rewards" }],
  ["/laporan", reportPage, { auth: true, parent: true, nav: "report" }],
  ["/tetapan", settingsPage, { auth: true, parent: true, nav: "account" }],
  ["/maklum-balas", feedbackAdminPage, { parent: true, nav: "account" }],
  ["/admin", adminPage, { auth: true, parent: true, nav: "account" }],
  ["/zon-ibu", momZonePage, { auth: true, parent: true, nav: "zone" }],
  ["/sekolah", schoolHome, { auth: true, child: true, nav: "learn" }],
  ["/sekolah/bab/:subject/:year/:topic", schoolChapter, { auth: true, child: true, nav: "learn" }],
  ["/sekolah/main/:subject/:year/:topic/:stage", schoolPlay, { auth: true, child: true, nav: "learn", focus: true }],
  ["/sekolah/ulang-kaji", schoolReview, { auth: true, child: true, nav: "learn", focus: true }],
  ["/sekolah/pintar", schoolSmart, { auth: true, child: true, nav: "learn", focus: true }],
  ["/sekolah/harian", schoolDaily, { auth: true, child: true, nav: "learn", focus: true }],
  ["/sekolah/cetak/:subject/:year/:topic", schoolPrint, { auth: true, child: true, nav: "learn" }],
  ["/games", gamesList, { auth: true, child: true, nav: "games" }],
  ["/games/:id", gamePlay, { auth: true, child: true, nav: "games", focus: "lv" }],
  ["/peta", mapsList, { auth: true, child: true, nav: "games" }],
  ["/peta/:id", mapView, { auth: true, child: true, nav: "games", focus: "s" }],
  ["/buku", booksList, { auth: true, child: true, nav: "learn" }],
  ["/buku/:id", bookRead, { auth: true, child: true, nav: "learn", focus: true }],
  ["/worksheet", worksheetList, { auth: true, nav: "learn" }],
  ["/worksheet/:id", worksheetView, { auth: true, nav: "learn" }],
  ["/pensel", penselList, { auth: true, child: true, nav: "learn" }],
  ["/pensel/:id", penselView, { auth: true, child: true, nav: "learn" }],
  ["/ibu", ibuList, { auth: true, parent: true, nav: "zone" }],
  ["/ibu/:id", ibuView, { auth: true, parent: true, nav: "zone" }],
  ["/planner", plannerList, { auth: true, parent: true, nav: "zone" }],
  ["/planner/:id", plannerView, { auth: true, parent: true, nav: "zone" }],
  ["/tips", tipsList, { auth: true, parent: true, nav: "zone" }],
  ["/tips/:id", tipsView, { auth: true, parent: true, nav: "zone" }],
].map(([path, fn, meta]) => {
  const keys = [];
  const re = new RegExp("^" + path.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "/?$");
  return { re, keys, fn, meta };
});

export function go(hash) { location.hash = hash; }

function parse() {
  const raw = location.hash.slice(1) || "/";
  const [path, qs] = raw.split("?");
  return { path, query: Object.fromEntries(new URLSearchParams(qs || "")) };
}

async function render() {
  stopSpeak();
  if (typeof cleanup === "function") { try { cleanup(); } catch {} }
  cleanup = null;
  const { path, query } = parse();
  let route = routes.find((r) => r.re.test(path));
  if (!route) {
    app.innerHTML = `<div id="bare"></div>`;
    notFound($("#bare"), store.user ? "#/app" : "#/", store.user ? "Ke laman app" : "Laman utama");
    app.insertAdjacentHTML("beforeend", fabHtml("low"));
    revealFab(app);
    document.title = "Halaman tidak dijumpai · Ilmora";
    return;
  }
  const m = path.match(route.re);
  const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));

  if (route.meta.auth && !store.user) { go(`/masuk?next=${encodeURIComponent(path)}`); return; }
  if ((path === "/masuk" || path === "/daftar") && store.user && !store.trial) { go(safeNext(query.next)); return; }
  if (path === "/masuk-anak" && store.device) { go("/app"); return; }
  if (route.meta.child && store.user && !store.children.length && !store.device) { go("/anak?baru=1"); return; }
  // a child's own device has no Parent Mode at all (parents use their own phone, signed in with e-mail)
  if (store.device && (route.meta.parent || (route.meta.child && !store.children.length))) {
    app.innerHTML = shell("me", false);
    bindShell();
    document.body.classList.add("mode-kids");
    document.body.classList.remove("mode-parent", "focus");
    deviceOnly($("#view"), !store.children.length);
    document.title = "Peranti anak · Ilmora";
    return;
  }

  // parent areas: ask the adult question first (skipped before the first child exists — sign-up flow)
  const needGate = route.meta.parent && store.user && store.children.length && gateEnabled() && !parentOk();
  let mount = app;
  if (route.meta.shell === false) {
    app.innerHTML = `<div id="bare"></div>`;
    mount = $("#bare");
  } else {
    app.innerHTML = shell(route.meta.nav, route.meta.parent && !needGate);
    mount = $("#view");
    bindShell();
  }
  const kids = route.meta.shell !== false && (!route.meta.parent || needGate);
  const focus = kids && (route.meta.focus === true || (typeof route.meta.focus === "string" && query[route.meta.focus] != null));
  document.body.classList.toggle("mode-kids", kids);
  document.body.classList.toggle("mode-parent", !kids && route.meta.shell !== false);
  document.body.classList.toggle("focus", !!focus);
  document.body.dataset.isle = focus ? isleFor(path, params) : "";
  window.scrollTo(0, 0);
  // feedback button: parents & visitors only — never inside Kids Mode
  if (!kids && !app.querySelector("[data-fb]")) app.insertAdjacentHTML("beforeend", fabHtml(route.meta.shell === false ? "low" : ""));
  revealFab(app);
  if (needGate) { parentGate(mount); document.title = "Untuk ibu bapa · Ilmora"; return; }
  if (route.meta.parent && store.user && store.children.length && gateEnabled()) markParent(); // sliding window while the parent keeps using these pages
  // optional daily screen-time limit (Kids Mode only; parents can always extend)
  if (kids && !route.meta.parent && store.user && store.activeChild && remaining(store.activeChild.id) === 0) { restScreen(mount, store.activeChild); document.title = "Masa rehat · Ilmora"; return; }
  mount.innerHTML = `<div class="loading" role="status"><div class="spin"></div>Memuatkan…</div>`;
  try {
    await Promise.all([applyOutfit(store.user ? store.activeChild : null), loadClips()]);
    cleanup = await route.fn(mount, params, query);
    const h1 = mount.querySelector("h1")?.textContent.trim();
    document.title = h1 ? `${h1} · Ilmora` : "Ilmora — Belajar Sambil Bermain";
  } catch (e) {
    console.error(e);
    mount.innerHTML = `<div class="wrap page"><div class="alert">Maaf, ada ralat: ${esc(e.message)}</div><p><a href="#/app">← Kembali ke laman utama</a></p></div>`;
  }
}

/** Which island a play screen belongs to (same keys as the home map) — gives it that island's backdrop. */
const SUBJECT_ISLE = { mat: "nombor", bm: "kata", en: "kata", sai: "sains" };
function isleFor(path, params) {
  if (path.startsWith("/sekolah")) return SUBJECT_ISLE[params.subject] || "kuiz";
  if (path.startsWith("/buku")) return "cerita";
  return "main";
}

// ---------------------------------------------------------------- shells
// Kids Mode: big friendly nav (bottom bar on phones & tablets, side rail on desktop), hidden while playing.
// Parent Mode: calm dashboard with a sidebar (collapsible on phones). Parent pages sit behind the adult question.
const KID_NAV = [["home", "🏠", "Utama", "#/app"], ["games", "🎮", "Main", "#/games"], ["learn", "🎒", "Belajar", "#/belajar"], ["rewards", "🏆", "Ganjaran", "#/ganjaran"], ["me", "😊", "Saya", "#/saya"]];
const PARENT_NAV = [
  ["dash", "📊", "Ringkasan", "#/ibubapa"], ["report", "📈", "Laporan", "#/laporan"], ["kids", "👨‍👩‍👧", "Profil Anak", "#/anak"],
  ["controls", "🛡️", "Kawalan", "#/kawalan"], ["zone", "💖", "Zon Ibu", "#/zon-ibu"], ["account", "⚙️", "Akaun & Tetapan", "#/tetapan"],
];
const notes = () => `
  ${store.user && (store.offline || store.pending()) ? `<div class="wrap no-print"><div class="demo-note offline-note" role="status"><span>📶 ${store.offline ? "Tiada internet — anak masih boleh bermain. " : ""}${store.pending() ? `<b>${store.pending()}</b> aktiviti akan disimpan bila sambungan kembali.` : "Kemajuan baharu akan disimpan bila sambungan kembali."}</span></div></div>` : ""}
  ${store.trial ? `<div class="wrap no-print"><div class="demo-note trial-note" role="note"><span>🧪 <b>Mod Cuba</b> — kemajuan disimpan dalam peranti ini sahaja.</span><a class="btn sm" href="#/daftar">💾 Simpan ke akaun</a></div></div>` : ""}
  ${store.mode === "demo" && !demoNoteDismissed() ? `<div class="wrap no-print"><div class="demo-note" role="note"><span>🧪 <b>Mod Demo</b> — data disimpan dalam pelayar ini sahaja.</span><button data-demo-ok aria-label="Tutup nota Mod Demo">✕</button></div></div>` : ""}`;

function shell(nav, parent) {
  return parent ? parentShell(nav) : kidsShell(nav);
}
function kidsShell(nav) {
  const c = store.activeChild;
  const stars = c ? store.totalStars(c.id) : 0;
  const cur = (k) => (nav === k ? ` class="on" aria-current="page"` : "");
  return `
  <header class="topbar kid-top no-print">
    <div class="wrap">
      <a class="brand" href="#/app" aria-label="Ilmora — laman utama"><span class="logo">🐼</span><span class="txt">Ilmora</span></a>
      <span class="spacer"></span>
      ${c ? `<a class="child-chip" href="#/saya" title="Profil saya"><span class="av">${esc(c.avatar || "🧒")}</span><span class="nm">${esc(c.name)}</span><span class="star-pill">⭐ ${stars}</span></a>` : ""}
      ${store.device ? "" : `<a class="parent-btn" href="#/ibubapa" aria-label="Mod Ibu Bapa (perlu pengesahan dewasa)"><span aria-hidden="true">🔒</span><span class="lbl">Ibu Bapa</span></a>`}
    </div>
  </header>
  ${notes()}
  <main id="view"></main>
  <nav class="kidnav bottomnav no-print" aria-label="Navigasi utama">
    ${KID_NAV.map(([k, ic, label, href]) => `<a href="${href}"${cur(k)}><span class="ic" aria-hidden="true">${ic}</span><span class="lb">${label}</span></a>`).join("")}
  </nav>`;
}
function parentShell(nav) {
  const cur = (k) => (nav === k ? ` class="on" aria-current="page"` : "");
  const title = PARENT_NAV.find(([k]) => k === nav)?.[2] || "Ibu Bapa";
  return `
  <div class="pshell">
    <aside class="pside no-print" id="pside" aria-label="Navigasi ibu bapa">
      <a class="brand" href="#/ibubapa"><span class="logo">🐼</span><span class="txt">Ilmora</span></a>
      <span class="pmode">Mod Ibu Bapa</span>
      <nav class="pnav">${PARENT_NAV.map(([k, ic, label, href]) => `<a href="${href}"${cur(k)}><span class="ic" aria-hidden="true">${ic}</span>${label}</a>`).join("")}</nav>
      <div class="pside-foot">
        ${store.children.length ? `<a class="btn block kid-return" href="#/app">🎈 Kembali ke Mod Anak</a>` : ""}
        <button class="pbtn-lock" data-plock>🔐 Kunci & keluar</button>
      </div>
    </aside>
    <div class="pscrim" data-pclose hidden></div>
    <div class="pmain">
      <header class="ptop no-print">
        <button class="pmenu" data-pmenu aria-label="Buka menu" aria-controls="pside" aria-expanded="false">☰</button>
        <b class="ptitle">${esc(title)}</b>
        <span class="spacer"></span>
        ${store.children.length ? `<a class="btn sm kid-return" href="#/app">🎈 Mod Anak</a>` : ""}
      </header>
      ${notes()}
      <main id="view"></main>
    </div>
  </div>`;
}
function demoNoteDismissed() {
  try { return !!(localStorage.getItem("ppl_demo_ok") || sessionStorage.getItem("ppl_demo_ok")); } catch { return false; }
}
function bindShell() {
  const side = $("#pside"), menu = $("[data-pmenu]"), scrim = $("[data-pclose]");
  if (side && menu) {
    const set = (open) => { side.classList.toggle("open", open); scrim.hidden = !open; menu.setAttribute("aria-expanded", String(open)); if (open) side.querySelector("a")?.focus(); };
    menu.onclick = () => set(!side.classList.contains("open"));
    scrim.onclick = () => set(false);
    side.addEventListener("keydown", (e) => { if (e.key === "Escape") { set(false); menu.focus(); } });
  }
  const lock = $("[data-plock]");
  if (lock) lock.onclick = () => { closeGate(); toast("Mod Ibu Bapa dikunci 🔐"); go("/app"); };
  const b = $("[data-demo-ok]");
  if (b) b.onclick = () => { try { localStorage.setItem("ppl_demo_ok", "1"); } catch {} b.closest(".wrap").remove(); };
}
watchBadges(store);
// keep the star counter in the top bar fresh
store.on(() => {
  const pill = $(".child-chip .star-pill");
  if (pill && store.activeChild) pill.textContent = `⭐ ${store.totalStars()}`;
});

// ---------------------------------------------------------------- auth pages
function authFrame(inner) {
  return `<main class="wrap page" style="max-width:480px">
    <p style="margin-top:8px"><a href="#/" style="text-decoration:none;font-weight:800">← Laman utama</a></p>
    <div class="center" style="margin:10px 0 16px"><div style="display:grid;place-items:center">${mascot("happy", 96, "bob")}</div>
      <h1 class="logo-type" style="font-size:2.4rem;margin:0" aria-label="Ilmora"><span class="a">Ilm</span><span class="b">ora</span></h1></div>
    <div class="card pad-lg">${inner}</div>
    ${store.mode === "demo" ? `<p class="small muted center" style="margin-top:12px">🧪 Mod Demo — akaun disimpan dalam pelayar ini sahaja.</p>` : ""}
    ${store.trial ? `<p class="alert info small" style="margin-top:12px">💾 Kemajuan dari <b>Mod Cuba</b> (profil anak, bintang, Kedai Pipi, ulang kaji) akan dipindahkan ke akaun anda.</p>` : ""}
  </main>`;
}
const installHidden = () => { try { return !!localStorage.getItem("ppl_install_x"); } catch { return false; } };
/** Offer to move a device trial into the account that just signed in (hub + Profil Anak). */
function trialMoveCard() {
  const t = !store.trial && store.user && store.trialOnDevice();
  if (!t) return "";
  return `<section class="card trial-move" data-trial-move>
    <div class="row"><span style="font-size:2rem" aria-hidden="true">💾</span><div class="grow"><b>Ada kemajuan dari Mod Cuba dalam peranti ini</b>
      <p class="small muted" style="margin:2px 0 0">${t.children.map((k) => esc(k.name)).join(", ")} · ⭐ ${t.stars} · ${t.attempts} aktiviti. Pindahkan ke akaun ini?</p></div></div>
    <div class="row" style="margin-top:8px"><button class="btn lime" data-trial-go>💾 Pindahkan</button><button class="btn ghost" data-trial-drop>Buang</button></div></section>`;
}
function bindTrialMove(el, after) {
  const box = el.querySelector("[data-trial-move]");
  if (!box) return;
  box.querySelector("[data-trial-go]").onclick = async () => {
    try { await runTrialImport(box); after(); } catch (e) { toast(e.message); after(); }
  };
  box.querySelector("[data-trial-drop]").onclick = async () => {
    if (!(await confirmBox("Buang kemajuan Mod Cuba dari peranti ini? Ia tidak boleh dikembalikan."))) return;
    await store.discardTrial();
    box.remove();
  };
}
/** Move a device trial into the signed-in account, showing progress inside `box`. */
async function runTrialImport(box) {
  box.innerHTML = `<div class="loading" role="status"><div class="spin"></div><span data-step>Memindahkan kemajuan…</span></div>`;
  const r = await store.importTrial((t) => { const st = box.querySelector("[data-step]"); if (st) st.textContent = t; });
  toast(`💾 ${r.children} profil anak dipindahkan${r.imported ? ` · ${r.imported} aktiviti` : ""} 🎉`);
  return r;
}
const GOOGLE_G = `<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
/** "Teruskan dengan Google" — appears only when the Google provider is switched on in Supabase. */
async function googleButton(el) {
  const slot = el.querySelector("[data-google]");
  if (!slot || !(await store.googleEnabled())) return;
  slot.innerHTML = `<a class="btn block google-btn" href="${esc(store.googleUrl())}">${GOOGLE_G}<span>Teruskan dengan Google</span></a><div class="or-line"><span>atau guna emel</span></div>`;
}
function loginPage(el, _p, query) {
  el.innerHTML = authFrame(`
    <h2>Log Masuk</h2>
    <div data-google></div>
    <form data-f novalidate>
      <label class="f"><span>Emel</span><input class="input" type="email" name="email" autocomplete="email" required></label>
      <label class="f"><span>Kata laluan</span><input class="input" type="password" name="password" autocomplete="current-password" required></label>
      <div class="alert" data-err hidden></div>
      <button class="btn block big" type="submit">Masuk 🚀</button>
    </form>
    <p class="center" style="margin-top:14px">Belum ada akaun? <a href="#/daftar${query.next ? "?next=" + encodeURIComponent(query.next) : ""}">Daftar percuma</a><br><a href="#/lupa" class="small">Lupa kata laluan?</a></p>
    ${store.mode === "cloud" ? `<a class="btn block ghost kid-login-link" href="#/masuk-anak">🧒 Saya anak — masuk dengan Kod Keluarga / PIN</a>` : ""}`);
  googleButton(el);
  formHandler(el, async (d) => {
    await store.signIn(d);
    go(store.trialOnDevice() ? "/app" : safeNext(query.next)); // the hub offers to move the trial
  });
}
// Child devices: connect with a Kod Keluarga (whole family, stays connected) or family name + PIN (one child).
function childLoginPage(el, _p, query) {
  if (store.mode !== "cloud") { el.innerHTML = authFrame(`<h2>Masuk anak</h2><p>Ciri ini hanya untuk versi awan.</p><a class="btn block" href="#/masuk">Ke Log Masuk</a>`); return; }
  if (store.user && !store.trial) {
    el.innerHTML = authFrame(`<h2>🧒 Saya anak</h2><p>Peranti ini sedang log masuk sebagai <b>ibu bapa</b>. Untuk jadikan ia peranti anak, log keluar dahulu (Akaun & Tetapan → Log keluar).</p><a class="btn block" href="#/app">Kembali</a>`);
    return;
  }
  const tab = query.cara === "pin" ? "pin" : "kod";
  el.innerHTML = authFrame(`
    <h2>🧒 Saya anak</h2>
    <p class="small muted" style="margin-top:-4px">Minta ibu atau bapa buka <b>Kawalan → Peranti anak</b> di telefon mereka.</p>
    <div class="seg" role="tablist" aria-label="Cara masuk">
      <a role="tab" href="#/masuk-anak" class="${tab === "kod" ? "on" : ""}" aria-selected="${tab === "kod"}">🔑 Kod Keluarga</a>
      <a role="tab" href="#/masuk-anak?cara=pin" class="${tab === "pin" ? "on" : ""}" aria-selected="${tab === "pin"}">👤 Nama keluarga + PIN</a>
    </div>
    <form data-f novalidate>
      ${tab === "kod" ? `
        <label class="f"><span>Kod Keluarga (6 huruf/nombor)</span><input class="input code-in" name="code" value="${esc((query.kod || "").toUpperCase().slice(0, 7))}" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="7" placeholder="K7P-9QX" required></label>
        <p class="small muted">Sambung sekali sahaja — selepas itu peranti ini terus masuk setiap kali dibuka. Semua adik-beradik boleh main di sini.</p>`
      : `
        <label class="f"><span>Nama keluarga</span><input class="input" name="family" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="contoh: keluarga-adib" required></label>
        <label class="f"><span>PIN saya (4 nombor)</span><input class="input code-in" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="current-password" maxlength="4" required></label>
        <p class="small muted">Boleh guna di mana-mana peranti. Hanya profil kamu yang dibuka.</p>`}
      <label class="f"><span>Nama peranti <small class="muted">(pilihan)</small></span><input class="input" name="label" maxlength="40" placeholder="contoh: Tablet Along"></label>
      <div class="alert" data-err hidden></div>
      <button class="btn block big lime" type="submit">Masuk 🚀</button>
    </form>
    <p class="center small" style="margin-top:14px"><a href="#/masuk">Ibu/bapa? Log masuk dengan emel</a></p>`);
  formHandler(el, async (d) => {
    if (tab === "kod") {
      const code = d.code.replace(/[^a-z0-9]/gi, "");
      if (code.length !== 6) throw new Error("Kod mesti 6 huruf/nombor.");
      await store.connectDevice({ code, label: d.label });
    } else {
      if (!d.family.trim()) throw new Error("Sila isi nama keluarga.");
      if (!/^\d{4}$/.test(d.pin)) throw new Error("PIN mesti 4 nombor.");
      await store.connectDevice({ family: d.family, pin: d.pin, label: d.label });
    }
    toast(`Hai, ${store.activeChild?.name || "kawan"}! 👋 Peranti ini sudah disambung.`);
    go("/app");
  });
  // opened from the QR code: connect straight away (once per code, so a refused code is not retried in a loop)
  const qrCode = (query.kod || "").replace(/[^a-z0-9]/gi, "").toUpperCase();
  if (tab === "kod" && qrCode.length === 6 && sessionStorage.getItem("ppl_qr_tried") !== qrCode) {
    sessionStorage.setItem("ppl_qr_tried", qrCode);
    setTimeout(() => el.querySelector("[data-f]")?.requestSubmit(), 300);
  }
}
function deviceOnly(el, noKids) {
  el.innerHTML = `<div class="wrap page"><section class="card pad-lg center device-only">
    <div aria-hidden="true">${mascot("happy", 110, "bob")}</div>
    ${noKids ? `<h1>Belum ada profil anak</h1><p class="lead">Minta ibu atau bapa tambah profil anak di telefon mereka, kemudian buka semula app ini.</p>
      <button class="btn" data-reload>🔄 Semak semula</button>`
    : `<h1>Ini peranti anak 🧒</h1><p class="lead">Mod Ibu Bapa tiada di peranti ini. Ibu atau bapa boleh lihat laporan dan tetapan di telefon sendiri (log masuk dengan emel).</p>
      <a class="btn" href="#/app">🏠 Ke laman utama</a>`}
  </section></div>`;
  const r = el.querySelector("[data-reload]");
  if (r) r.onclick = async () => { r.disabled = true; try { await store.load(); } catch (e) { toast(e.message); } render(); };
}
function signupPage(el, _p, query) {
  el.innerHTML = authFrame(`
    <h2>Daftar Akaun Ibu/Bapa</h2>
    <div data-google></div>
    <form data-f novalidate>
      <label class="f"><span>Nama anda</span><input class="input" name="name" autocomplete="name" required maxlength="60"></label>
      <label class="f"><span>Emel</span><input class="input" type="email" name="email" autocomplete="email" required></label>
      <label class="f"><span>Kata laluan (min 6 aksara)</span><input class="input" type="password" name="password" autocomplete="new-password" minlength="6" required></label>
      <div class="alert" data-err hidden></div>
      <button class="btn block big lime" type="submit">Daftar & Mula 🎉</button>
      <p class="small muted center" style="margin:10px 0 0">Dengan mendaftar, anda bersetuju dengan <a href="#/privasi">Polisi Privasi</a> kami.</p>
    </form>
    <p class="center" style="margin-top:14px">Sudah ada akaun? <a href="#/masuk">Log masuk</a></p>`);
  googleButton(el);
  formHandler(el, async (d) => {
    if (!d.name.trim()) throw new Error("Sila isi nama anda.");
    if (!/^\S+@\S+\.\S+$/.test(d.email)) throw new Error("Format emel tidak sah.");
    if (d.password.length < 6) throw new Error("Kata laluan mesti sekurang-kurangnya 6 aksara.");
    const r = await store.signUp(d);
    if (r.needsConfirm) {
      el.querySelector(".card").innerHTML = `<h2>Semak emel anda 📧</h2><p>Kami telah menghantar pautan pengesahan ke <b>${esc(d.email)}</b>. Klik pautan itu, kemudian log masuk.</p>${store.trial ? `<p class="small muted">Sementara itu, anak boleh terus bermain dalam Mod Cuba — kemajuan akan dipindahkan selepas anda log masuk.</p>` : ""}<a class="btn block" href="#/masuk">Ke Log Masuk</a>`;
      return;
    }
    toast("Akaun berjaya dicipta! 🎉");
    if (store.trialOnDevice()) {
      try { await runTrialImport(el.querySelector(".card")); go("/app"); }
      catch (e) { toast(e.message); go("/app"); } // the hub keeps offering the move until it works
      return;
    }
    go("/anak?baru=1");
  });
}
function forgotPage(el) {
  el.innerHTML = authFrame(`
    <h2>Lupa Kata Laluan</h2>
    <form data-f novalidate>
      <label class="f"><span>Emel akaun</span><input class="input" type="email" name="email" required></label>
      <div class="alert" data-err hidden></div>
      <button class="btn block" type="submit">Hantar pautan reset</button>
    </form>
    <p class="center" style="margin-top:14px"><a href="#/masuk">← Log masuk</a></p>`);
  formHandler(el, async (d) => {
    await store.resetPassword(d.email);
    el.querySelector(".card").innerHTML = `<h2>Emel dihantar 📧</h2><p>Jika akaun wujud, pautan reset kata laluan telah dihantar ke ${esc(d.email)}.</p><a class="btn block" href="#/masuk">Ke Log Masuk</a>`;
  });
}
function newPasswordPage(el) {
  el.innerHTML = authFrame(`
    <h2>Kata Laluan Baru</h2>
    <form data-f novalidate>
      <label class="f"><span>Kata laluan baru (min 6 aksara)</span><input class="input" type="password" name="password" autocomplete="new-password" minlength="6" required></label>
      <div class="alert" data-err hidden></div>
      <button class="btn block" type="submit">Simpan</button>
    </form>`);
  formHandler(el, async (d) => {
    if (d.password.length < 6) throw new Error("Kata laluan mesti sekurang-kurangnya 6 aksara.");
    await store.updatePassword(d.password);
    toast("Kata laluan dikemas kini ✅");
    go("/app");
  });
}
function formHandler(el, fn) {
  const f = el.querySelector("[data-f]");
  const err = el.querySelector("[data-err]");
  f.onsubmit = async (e) => {
    e.preventDefault();
    err.hidden = true;
    const btn = f.querySelector("[type=submit]");
    btn.disabled = true;
    try { await fn(Object.fromEntries(new FormData(f))); }
    catch (ex) { err.textContent = ex.message; err.hidden = false; }
    finally { btn.disabled = false; }
  };
}

// ---------------------------------------------------------------- hub
function hubPage(el) {
  const c = store.activeChild;
  const stars = store.totalStars(c.id);
  const stick = store.stickerCount(c.id);
  const toNext = STARS_PER_STICKER - (stars % STARS_PER_STICKER);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Selamat pagi" : hour < 15 ? "Selamat tengah hari" : hour < 19 ? "Selamat petang" : "Selamat malam";
  const cats = GAME_CATS.filter(([k]) => k !== "semua" && GAMES.some((g) => g.cat === k));
  const CAT_TINT = { prasekolah: "#ffe9f3", minda: "#ede9fe", arcade: "#fff4d6", kreatif: "#ffedd5", matematik: "#e0f2fe", bahasa: "#dcfce7", dunia: "#e0f7f4" };
  const g = gradeOf(c), yr = g || 1;
  const gStars = (pred) => GAMES.filter(pred).reduce((n, x) => n + gameStatus(x).s, 0);
  const subj = (id) => subjectProgress(id, yr).stars;
  const isles = [
    { key: "nombor", label: "Pulau Nombor", sub: g ? `Matematik ${gradeLabel(g)}` : "Games nombor", href: g ? `#/sekolah?t=${g}&s=mat` : "#/games?cat=matematik", stars: g ? subj("mat") : gStars((x) => x.cat === "matematik") },
    { key: "kata", label: "Pulau Kata", sub: g ? "Bahasa Melayu & English" : "Huruf & perkataan", href: g ? `#/sekolah?t=${g}&s=bm` : "#/games?cat=bahasa", stars: g ? subj("bm") + subj("en") : gStars((x) => x.cat === "bahasa") },
    { key: "cerita", label: "Pulau Cerita", sub: "Buku cerita bersuara", href: "#/buku", stars: sectionProgress(SECTIONS.find((x) => x.key === "buku"), c.id) },
    { key: "kuiz", label: "Arena Kuiz", sub: "Latihan Pintar Pipi", href: g ? "#/sekolah/pintar" : "#/sekolah", stars: null },
    { key: "main", label: "Pulau Permainan", sub: "Semua games", href: "#/games", stars: gStars(() => true) },
    { key: "sains", label: "Pulau Sains", sub: g ? `Sains ${gradeLabel(g)}` : "Sains & dunia", href: g ? `#/sekolah?t=${g}&s=sai` : "#/games?cat=dunia", stars: g ? subj("sai") : gStars((x) => x.cat === "dunia") },
  ];
  el.innerHTML = `<div class="wrap page stack home">
    <section class="hello">
      <div class="hello-art" aria-hidden="true">${buddy(buddyFor(c), 86)}${mascot("cheer", 78, "bob")}</div>
      <a class="hello-av" href="#/saya" title="Profil saya" aria-label="Profil saya">${esc(c.avatar || "🐼")}</a>
      <div class="hello-main">
        <p class="hello-greet">${greet} 👋</p>
        <h1>Hai, ${esc(c.name)}!</h1>
        ${xpBar(store.xpOf(c.id))}
      </div>
      <div class="hello-stats">
        <a href="#/ganjaran" class="stat"><b>⭐ ${stars}</b><span>bintang</span></a>
        <a href="#/ganjaran" class="stat"><b>🎁 ${stick}<small>/${STICKERS.length}</small></b><span>pelekat</span></a>
        <span class="stat" data-streak hidden></span>
      </div>
      <div class="hello-next"><span>🎁 <b>${toNext}</b> ⭐ lagi untuk pelekat baharu</span><div class="progress gift" aria-hidden="true"><i style="width:${Math.round(((STARS_PER_STICKER - toNext) / STARS_PER_STICKER) * 100)}%"></i></div></div>
    </section>
    <div class="map-head"><h2>🧭 Jom jelajah, ${esc(c.name)}!</h2><span>Pilih pulau untuk mula</span></div>
    ${islandMap(isles)}
    ${trialMoveCard()}
    ${!installHidden() ? installCard().replace('data-install-card>', 'data-install-card><button class="install-x" data-install-x aria-label="Tutup">✕</button>') : ""}
    <div data-onb></div>
    <div class="search" role="search">
      <span class="ic" aria-hidden="true">🔍</span>
      <label for="topic-q" class="sr-only">Cari topik</label>
      <input id="topic-q" class="input" type="search" placeholder="Cari: sifir, warna, cerita…" autocomplete="off" maxlength="40">
      <button class="btn sm ghost clear" data-clear hidden aria-label="Kosongkan carian">✕</button>
    </div>
    <div data-results hidden></div>
    <div class="home-grid" data-learn>
      <section class="card missions-card"><h2>🎯 Misi Hari Ini</h2><div class="streak-week" data-week></div><div data-missions>${skel(3)}</div></section>
      <section class="card continue-card"><h2>▶️ Sambung Bermain</h2><div data-continue>${skel(2)}</div></section>
    </div>
    <div data-zones>
      ${schoolStrip(c)}
      <div class="section-h"><h2>✨ Cadangan untuk ${esc(c.name)}</h2></div>
      <div data-recs>${skel(2)}</div>
      <div class="section-h"><h2>🎮 Games pilihan</h2><a href="#/games">Semua games →</a></div>
      <div class="game-row" data-picks></div>
      <div class="section-h"><h2>🗂️ Pilih kategori</h2></div>
      <nav class="cat-grid" aria-label="Kategori games">${cats.map(([k, label]) => { const [e, ...w] = label.split(" "); return `<a class="cat-tile" href="#/games?cat=${k}" style="--tile:${CAT_TINT[k] || "#eef2ff"}"><span aria-hidden="true">${e}</span><b>${esc(w.join(" "))}</b></a>`; }).join("")}
        <a class="cat-tile" href="#/buku" style="--tile:#fef3c7"><span aria-hidden="true">📚</span><b>Buku Cerita</b></a>
        <a class="cat-tile" href="#/peta" style="--tile:#fce7f3"><span aria-hidden="true">🗺️</span><b>Peta Kartun</b></a></nav>
    </div>
  </div>`;
  bindTopicSearch(el);
  fillLearning(el, c);
}
const skel = (n) => `<div class="skel-list" aria-hidden="true">${'<div class="skel line"></div>'.repeat(n)}</div><span class="sr-only" role="status">Memuatkan…</span>`;

/** Where an attempt can be resumed from (games, school chapters, maps, books, colouring). */
function resumeOf(a) {
  const id = a.activity_id;
  if (id.startsWith("sek:")) {
    const p = parseActivity(id);
    const t = p && topicById(p.subject, p.year, p.topic);
    return t ? { key: `sek:${p.subject}:${p.year}:${p.topic}`, href: `#/sekolah/bab/${p.subject}/${p.year}/${t.id}`, emoji: t.emoji, title: t.title, sub: `${subjectById(p.subject).short} · Tahun ${p.year}` } : null;
  }
  const [cat, gid, lv] = id.split(":");
  if (cat === "game") { const g = GAMES.find((x) => x.id === gid); if (!g) return null; const st = gameStatus(g); const next = Math.min(g.levels.length - 1, st.done); return { key: id.split(":").slice(0, 2).join(":"), href: `#/games/${g.id}?lv=${next}`, emoji: g.emoji, title: g.title, sub: `${g.levels[next].name} · ⭐ ${st.s}/${st.max}`, pct: st.pct }; }
  if (cat === "peta") { const m = MAPS.find((x) => x.id === gid); return m ? { key: `peta:${gid}`, href: `#/peta/${gid}`, emoji: m.emoji, title: m.title, sub: "Peta Kartun" } : null; }
  if (cat === "buku") { const bk = BOOKS.find((x) => x.id === gid); return bk ? { key: `buku:${gid}`, href: `#/buku/${gid}`, emoji: bk.emoji, title: bk.title, sub: "Buku Cerita" } : null; }
  return null;
}

/** Quick "continue" row for school-age children (Tahun 1–6). */
function schoolStrip(c) {
  const g = gradeOf(c);
  if (!g) return `<a class="school-strip mini" href="#/sekolah"><span class="ss-e">🎒</span><span><b>Sekolah Tahun 1–6</b><small>Matematik, BM, English & Sains ikut topik KSSR</small></span><span aria-hidden="true">→</span></a>`;
  return `<section class="school-strip" aria-label="Sekolah ${gradeLabel(g)}">
    <a class="ss-head" href="#/sekolah?t=${g}"><span class="ss-e">🎒</span><span><b>Sekolah · ${gradeLabel(g)}</b><small>Teruskan pembelajaran hari ini</small></span><span class="ss-all">Semua →</span></a>
    <div class="ss-subjects">${SUBJECTS.map((s, i) => { const t = nextTopic(s.id, g), p = subjectProgress(s.id, g); return `<a class="ss-sub" style="--tc:${s.color};--ta:${s.accent};--i:${i}" href="#/sekolah/bab/${s.id}/${g}/${t.id}">
      <span class="ss-top"><span>${s.emoji} ${esc(s.short)}</span><b>${p.pct}%</b></span>
      <span class="ss-t">${t.emoji} ${esc(t.title)}</span>
      <span class="ss-bar"><i style="width:${p.pct}%"></i></span>
      <span class="ss-go">${chapterStars(s.id, g, t.id) ? "Teruskan" : "Mula"} ▶</span></a>`; }).join("")}</div>
  </section>`;
}

function xpBar(xp) {
  const L = levelInfo(xp);
  return `<div class="xp-bar" title="${xp} XP">
    <div class="row between small" style="font-weight:800"><span>🏅 Tahap ${L.level} · ${esc(levelTitle(L.level))}</span><span>${xp} / ${L.next} XP</span></div>
    <div class="progress"><i style="width:${L.pct}%"></i></div></div>`;
}
const CATALOG = { games: GAMES, maps: MAPS, books: BOOKS };
/** School hooks for recommendations(): label weak topics and suggest the next chapter per subject. */
function schoolCatalog(c) {
  const g = gradeOf(c);
  return {
    lookup(fam) {
      const p = parseActivity(`${fam}-latihan`);
      const t = p && topicById(p.subject, p.year, p.topic);
      return t ? { emoji: t.emoji, title: `${subjectById(p.subject).short} T${p.year}: ${t.title}`, href: `#/sekolah/bab/${p.subject}/${p.year}/${t.id}` } : null;
    },
    upNext: g ? SUBJECTS.map((s) => { const t = nextTopic(s.id, g); return { emoji: t.emoji, title: `${s.short}: ${t.title}`, href: `#/sekolah/bab/${s.id}/${g}/${t.id}`, reason: chapterStars(s.id, g, t.id) ? "Teruskan bab ini" : `Bab seterusnya untuk ${gradeLabel(g)}` }; }) : [],
  };
}
async function fillLearning(el, c) {
  const mBox = el.querySelector("[data-missions]");
  const rBox = el.querySelector("[data-recs]");
  const age = Number(c.age) || null;
  const fits = (g) => { if (!age) return true; const [lo, hi] = String(g.age || "").split(/[–-]/).map(Number); return !lo || (age >= lo && age <= (hi || lo)); };
  const picks = GAMES.filter((g) => store.isPublished(`game:${g.id}`) && fits(g)).map((g) => [g, gameStatus(g)])
    .sort((x, y) => (x[1].state === "play" ? 0 : x[1].state === "new" ? 1 : 2) - (y[1].state === "play" ? 0 : y[1].state === "new" ? 1 : 2)).slice(0, 6);
  el.querySelector("[data-picks]").innerHTML = picks.map(([g]) => gameCard(g, { compact: true })).join("");
  let attempts = [];
  try { attempts = await store.attempts(c.id); }
  catch (e) {
    console.warn(e);
    mBox.innerHTML = rBox.innerHTML = el.querySelector("[data-continue]").innerHTML = `<p class="small muted">Tidak dapat memuatkan aktiviti terkini. Semak sambungan internet.</p>`;
    return;
  }
  if (!mBox.isConnected) return;
  const seen = new Set(), cont = [];
  for (const a of attempts) { const r = resumeOf(a); if (r && !seen.has(r.key)) { seen.add(r.key); cont.push(r); } if (cont.length >= 3) break; }
  el.querySelector("[data-continue]").innerHTML = cont.length
    ? `<div class="stack">${cont.map((r) => `<a class="resume" href="${r.href}"><span class="e" aria-hidden="true">${r.emoji}</span><span class="grow"><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></span><span class="go" aria-hidden="true">▶</span></a>`).join("")}</div>`
    : `<p class="muted">Belum ada lagi. Pilih satu game di bawah untuk mula! 🚀</p>`;
  const st = streak(attempts);
  const sBox = el.querySelector("[data-streak]");
  sBox.hidden = false;
  sBox.title = `Rekod terbaik: ${st.best} hari`;
  sBox.innerHTML = `<b>🔥 ${st.current}</b><span>hari berturut</span>`;
  el.querySelector("[data-week]").innerHTML = `<div class="streak-days">${st.week.map((d) => `<span class="${d.active ? "on" : ""}${d.today ? " today" : ""}" title="${d.day}"><i aria-hidden="true">${d.active ? "🔥" : ""}</i>${d.label}</span>`).join("")}</div>
    <p class="small muted">${st.playedToday ? `Hebat! Rekod terbaik: ${st.best} hari.` : st.current ? `Main hari ini untuk teruskan ${st.current} hari berturut! 🔥` : "Main satu aktiviti hari ini untuk mula rekod 🔥"}</p>`;
  const ms = dailyMissions(attempts);
  const allDone = ms.every((m) => m.complete);
  mBox.innerHTML = `<div class="stack">${ms.map((m) => `<div class="mission ${m.complete ? "done" : ""}"><span class="e" aria-hidden="true">${m.complete ? "✅" : m.emoji}</span><span class="grow">${esc(m.text)}</span><b>${m.done}/${m.need}</b></div>`).join("")}</div>
    <p class="small muted" style="margin:10px 0 0">${allDone ? "Hebat! Semua misi hari ini selesai 🎉" : "Misi baharu setiap hari — tiada denda jika terlepas."}</p>`;
  const recs = recommendations({ child: c, progress: store.progress[c.id] || {}, attempts, catalog: { ...CATALOG, school: schoolCatalog(c) }, isPublished: (f) => store.isPublished(f) });
  bindTrialMove(el, () => render());
  bindInstall(el);
  el.querySelector("[data-install-x]")?.addEventListener("click", (e) => { try { localStorage.setItem("ppl_install_x", "1"); } catch {} e.target.closest("[data-install-card]").remove(); });
  if (!attempts.length && !onboardingSeen(c.id) && !el.querySelector("[data-trial-move]")) onboarding(el.querySelector("[data-onb]"), c, recs);
  rBox.innerHTML = recs.length
    ? `<div class="rec-grid">${recs.map((r) => `<a class="rec" href="${r.href}"><span class="e" aria-hidden="true">${r.emoji}</span><span class="grow"><b>${esc(r.title)}</b><span class="small muted" style="display:block">${esc(r.reason)}</span></span><span aria-hidden="true">➡️</span></a>`).join("")}</div>`
    : `<p class="muted">Teruskan bermain — cadangan akan muncul berdasarkan aktiviti ${esc(c.name)}.</p>`;
}

// ---------------------------------------------------------------- first-run welcome (per child, until first activity)
const onbKey = (id) => `ppl_onb_${id}`;
function onboardingSeen(id) { try { return localStorage.getItem(onbKey(id)) === "1"; } catch { return false; } }
function markOnboarded(id) { try { localStorage.setItem(onbKey(id), "1"); } catch {} }
function onboarding(box, c, recs) {
  const first = recs[0];
  const needAge = !c.age;
  box.innerHTML = `<section class="onb" aria-label="Selamat datang">
    <div class="onb-art">${mascot(needAge ? "think" : "cheer", 104)}</div>
    <div class="onb-body">
      <h2>Hai ${esc(c.name)}! Saya Pipi Panda 👋</h2>
      ${needAge ? `<p>Berapa umur ${esc(c.name)}? Pipi akan pilih aktiviti yang sesuai.</p>
        <div class="chips" role="group" aria-label="Umur">${[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => `<button class="chip" data-age="${a}">${a} tahun</button>`).join("")}</div>`
      : `<ol class="onb-steps"><li><span aria-hidden="true">🎮</span>Main aktiviti</li><li><span aria-hidden="true">⭐</span>Dapat bintang</li><li><span aria-hidden="true">🎁</span>Buka pelekat</li></ol>
        ${first ? `<p class="small muted" style="margin:0 0 8px">Jom mula dengan:</p><a class="btn big block" href="${first.href}" data-onb-go>${first.emoji} ${esc(first.title)}</a>` : ""}`}
      <button class="onb-skip" data-onb-skip>Nanti</button>
    </div></section>`;
  box.querySelectorAll("[data-age]").forEach((b) => (b.onclick = async () => {
    box.querySelectorAll("[data-age]").forEach((x) => (x.disabled = true));
    try { await store.updateChild(c.id, { age: Number(b.dataset.age) }); render(); } // re-render: recommendations use the age
    catch (e) { toast(e.message); box.querySelectorAll("[data-age]").forEach((x) => (x.disabled = false)); }
  }));
  box.querySelector("[data-onb-go]")?.addEventListener("click", () => markOnboarded(c.id));
  box.querySelector("[data-onb-skip]").onclick = () => { markOnboarded(c.id); box.innerHTML = ""; };
  if (autoSpeakOn()) speak(`Hai ${c.name}! Saya Pipi Panda. Jom belajar sambil bermain!`);
}

function bindTopicSearch(el) {
  const input = el.querySelector("#topic-q");
  const box = el.querySelector("[data-results]");
  const zones = el.querySelectorAll("[data-zones], [data-learn]");
  const clear = el.querySelector("[data-clear]");
  const run = () => {
    const q = input.value.trim();
    clear.hidden = !q;
    if (!q) { box.hidden = true; zones.forEach((z) => (z.hidden = false)); return; }
    const res = searchTopics(q);
    zones.forEach((z) => (z.hidden = true));
    box.hidden = false;
    box.innerHTML = res.length
      ? `<p class="small muted" style="margin:12px 0 8px">${res.length} topik dijumpai</p><div class="grid">${res.map(({ s, it }) => `<a class="tile" href="${s.href}/${it.id}" style="--tile:${it.color || s.color}"><span class="em">${it.emoji}</span><span class="tt">${esc(it.title)}</span><span class="ds">${esc(s.title)}</span></a>`).join("")}</div>`
      : `<div class="card center" style="margin-top:12px"><div style="font-size:2.6rem">🔎</div><p><b>Tiada topik untuk "<span data-q></span>"</b><br><span class="small muted">Cuba perkataan lain, cth: sifir, buah, warna, cerita, cuaca.</span></p></div>`;
    const qs = box.querySelector("[data-q]");
    if (qs) qs.textContent = q;
  };
  input.addEventListener("input", run);
  clear.onclick = () => { input.value = ""; run(); input.focus(); };
}

function momZonePage(el) {
  const mom = SECTIONS.filter((s) => s.zone === "ibu");
  el.innerHTML = `<div class="wrap page stack">
    <div class="phead"><div><h1>Zon Ibu 💖</h1><p class="pmuted">Rehat, rancang & berkembang — untuk ibu dan bapa.</p></div></div>
    <div class="grid">
      ${mom.map((s) => `<a class="tile" href="${s.href}" style="--tile:${s.color}"><span class="em">${s.emoji}</span><span class="tt">${s.title}</span><span class="ds">${s.count} topik</span></a>`).join("")}
      <a class="tile" href="#/laporan" style="--tile:#e8f7ff"><span class="em">📊</span><span class="tt">Laporan Anak</span><span class="ds">Kemajuan pembelajaran</span></a>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- children
const AVATARS = ["🐼", "🐰", "🦄", "🐯", "🦊", "🐻", "🐱", "🐶", "🐸", "🐵", "🦁", "🐨", "👧", "👦", "🧕", "👸", "🤴", "🦸"];
function childrenPage(el, _p, query) {
  const draw = () => {
    const active = store.activeChild;
    el.innerHTML = `<div class="wrap page stack" style="max-width:720px">
      <div class="pagehead">${store.children.length ? `<a class="back" href="#/app" aria-label="Kembali">←</a>` : ""}<h1>Profil Anak</h1></div>
      ${trialMoveCard()}
      ${query.baru && !store.children.length ? `<div class="alert info">👋 Selamat datang! Tambah profil anak dahulu supaya bintang & kemajuan dapat disimpan.</div>` : ""}
      <div class="stack">
        ${store.children.map((c) => `
          <div class="card soft row">
            <span style="font-size:2.6rem">${esc(c.avatar || "🧒")}</span>
            <div class="grow"><b style="font-size:1.15rem">${esc(c.name)}</b><div class="small muted">${c.age ? `${esc(c.age)} tahun · ` : ""}${gradeLabel(gradeOf(c))} · ⭐ ${store.totalStars(c.id)}</div></div>
            ${active?.id === c.id ? `<span class="star-pill">Aktif</span>` : `<button class="btn sm" data-use="${c.id}">Guna</button>`}
            <button class="btn sm ghost" data-edit="${c.id}" aria-label="Ubah">✏️</button>
          </div>`).join("")}
      </div>
      <div class="card">
        <h3 data-ftitle>Tambah anak</h3>
        <form data-f>
          <input type="hidden" name="id">
          <label class="f"><span>Nama panggilan</span><input class="input" name="name" required maxlength="30"></label>
          <div class="filters">
            <label class="f"><span>Umur</span><select class="input" name="age">${["", 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => `<option value="${a}">${a ? a + " tahun" : "— pilih —"}</option>`).join("")}</select></label>
            <label class="f"><span>Darjah</span><select class="input" name="grade"><option value="">Ikut umur</option>${[0, 1, 2, 3, 4, 5, 6].map((g) => `<option value="${g}">${gradeLabel(g)}</option>`).join("")}</select></label>
          </div>
          <span style="font-weight:800;font-size:.92rem">Pilih avatar</span>
          <div class="chips" style="margin:6px 0 14px">${AVATARS.map((a, i) => `<label class="chip" style="font-size:1.5rem;padding:4px 8px"><input type="radio" name="avatar" value="${a}" ${i === 0 ? "checked" : ""} style="display:none">${a}</label>`).join("")}</div>
          <div class="row"><button class="btn lime grow" type="submit">Simpan</button><button class="btn ghost" type="button" data-cancel hidden>Batal</button><button class="btn ghost" type="button" data-del hidden style="--fg:#b4235f">Padam</button></div>
        </form>
      </div>
      ${store.children.length ? `<a class="btn block big" href="#/app">Mula Bermain 🎈</a>` : ""}
    </div>`;
    const f = el.querySelector("[data-f]");
    const syncChips = () => f.querySelectorAll(".chip").forEach((ch) => ch.classList.toggle("on", ch.querySelector("input").checked));
    f.querySelectorAll(".chip input").forEach((r) => (r.onchange = syncChips));
    syncChips();
    bindTrialMove(el, () => (store.children.length ? go("/app") : draw()));
    el.querySelectorAll("[data-use]").forEach((b) => (b.onclick = () => { store.setActiveChild(b.dataset.use); toast("Profil ditukar"); go("/app"); }));
    el.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => {
      const c = store.children.find((x) => x.id === b.dataset.edit);
      f.id.value = c.id; f.name.value = c.name; f.age.value = c.age || ""; f.grade.value = c.grade ?? "";
      f.querySelectorAll("[name=avatar]").forEach((r) => (r.checked = r.value === c.avatar));
      syncChips();
      el.querySelector("[data-ftitle]").textContent = `Ubah ${c.name}`;
      f.querySelector("[data-cancel]").hidden = false;
      f.querySelector("[data-del]").hidden = false;
      f.scrollIntoView({ behavior: "smooth" });
    }));
    f.querySelector("[data-cancel]").onclick = draw;
    f.querySelector("[data-del]").onclick = async () => {
      const c = store.children.find((x) => x.id === f.id.value);
      if (!(await confirmBox(`Padam profil ${c.name}? Semua bintang & kemajuan akan hilang.`, "Padam"))) return;
      await store.removeChild(c.id);
      toast("Profil dipadam");
      draw();
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const data = { name: d.name.trim(), age: d.age ? Number(d.age) : null, grade: d.grade === "" ? null : Number(d.grade), avatar: d.avatar || "🐼" };
      if (!data.name) return toast("Sila isi nama");
      try {
        if (d.id) await store.updateChild(d.id, data);
        else await store.addChild(data);
        toast("Disimpan ✅");
        if (!d.id && query.baru) return go("/app");
        draw();
      } catch (ex) { toast(ex.message); }
    };
  };
  draw();
}

// ---------------------------------------------------------------- rewards
async function rewardsPage(el) {
  const c = store.activeChild;
  const rows = Object.values(store.progress[c.id] || {});
  const stars = store.totalStars(c.id);
  const have = store.stickerCount(c.id);
  const toNext = STARS_PER_STICKER - (stars % STARS_PER_STICKER);
  const earnedIds = new Set(earnedBadges(rows, stars).map((b) => b.id));
  el.innerHTML = `<div class="wrap page stack">
    <section class="treasure-hero">
      <div class="th-art">${treasureIsland(((stars % STARS_PER_STICKER) / STARS_PER_STICKER) * 100)}</div>
      <div class="th-main">
        <p class="k-eyebrow">🏝️ Pulau Harta Karun</p>
        <h1>Ganjaran ${esc(c.name)}</h1>
        <div class="th-stats"><span><b>⭐ ${stars}</b> bintang</span><span><b>🎁 ${have}</b>/${STICKERS.length} pelekat</span><span><b>🏅 ${earnedIds.size}</b>/${BADGES.length} lencana</span></div>
        <p class="th-next">${have >= STICKERS.length ? "Semua pelekat sudah dibuka — hebat!" : `Lagi <b>${toNext} ⭐</b> untuk buka peti harta & dapat pelekat baharu!`}</p>
      </div>
    </section>
    <section class="card shop" data-shop aria-label="Kedai Pipi"></section>
    <div class="card"><h2>🎁 Koleksi Pelekat</h2>
      <div class="stickers">${STICKERS.map((s, i) => `<div class="sticker ${i < have ? "on" : "off"}" title="${i < have ? "Dibuka" : `Perlu ${(i + 1) * STARS_PER_STICKER} bintang`}">${i < have ? s : "❔"}</div>`).join("")}</div>
    </div>
    <div class="card"><h2>🏅 Lencana</h2>
      <div class="medals">${BADGES.map((b) => {
        const ok = earnedIds.has(b.id), pr = badgeProgress(b, rows, stars);
        return `<div class="medal-tile ${ok ? "on" : "locked"}"><span class="mt-coin" aria-hidden="true">${ok ? b.e : "🔒"}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>
          ${ok ? `<span class="mt-ok">✔ Diperoleh</span>` : pr ? `<span class="mt-bar" role="img" aria-label="${pr[0]} daripada ${pr[1]}"><i style="width:${Math.round((pr[0] / pr[1]) * 100)}%"></i></span><span class="mt-n">${pr[0]}/${pr[1]}</span>` : ""}</div>`;
      }).join("")}</div>
    </div>
  </div>`;
  const box = el.querySelector("[data-shop]");
  let shop = await loadShop(c.id), tab = SLOTS[0].id, preview = null;
  const draw = () => {
    if (!box.isConnected) return;
    const coins = balance(c.id, shop);
    const look = outfitLayers(preview ? { ...shop.wear, [itemById(preview).slot]: preview } : shop.wear);
    box.innerHTML = `
      <div class="shop-head">
        <div class="shop-stage">${mascot(preview ? "cheer" : "happy", 150, "bob", { outfit: look.ids.length ? look : null })}</div>
        <div class="shop-info"><h2>🛍️ Kedai Pipi</h2>
          <p class="small muted" style="margin:0 0 8px">Tukar bintang dengan aksesori untuk Pipi. Pelekat & lencana tidak hilang.</p>
          <div class="shop-coin" data-coins>⭐ <b>${coins}</b> boleh dibelanjakan</div>
          ${preview ? `<p class="small" style="margin:8px 0 0">👀 Mencuba: <b>${esc(itemById(preview).name)}</b></p>` : ""}</div>
      </div>
      <div class="shop-tabs" role="tablist">${SLOTS.map((t) => `<button role="tab" class="chip ${t.id === tab ? "on" : ""}" aria-selected="${t.id === tab}" data-tab="${t.id}">${t.emoji} ${t.title}</button>`).join("")}</div>
      <div class="shop-grid">${ITEMS.filter((i) => i.slot === tab).map((i) => {
        const own = shop.owned.includes(i.id), on = shop.wear[i.slot] === i.id, can = coins >= i.price;
        return `<div class="shop-item ${on ? "on" : ""} ${own ? "own" : ""}" data-item="${i.id}">
          <button class="shop-pic" data-try="${i.id}" aria-label="Cuba ${esc(i.name)}">${mascot("happy", 76, "", { outfit: outfitLayers({ [i.slot]: i.id }) })}</button>
          <b>${esc(i.name)}</b>
          ${own ? `<button class="btn sm ${on ? "ghost" : ""}" data-puton="${i.id}">${on ? "Tanggalkan" : "Pakai"}</button>`
            : `<button class="btn sm" data-buy="${i.id}" ${can ? "" : "disabled"}>⭐ ${i.price}${can ? " Beli" : ""}</button>`}
        </div>`; }).join("")}</div>
      ${coins < Math.min(...ITEMS.filter((i) => !shop.owned.includes(i.id)).map((i) => i.price), Infinity) ? `<p class="small muted center" style="margin:6px 0 0">Main di Sekolah & Games untuk kumpul lebih banyak ⭐!</p>` : ""}`;
    box.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; preview = null; draw(); }));
    box.querySelectorAll("[data-try]").forEach((b) => (b.onclick = () => { preview = preview === b.dataset.try ? null : b.dataset.try; draw(); }));
    box.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = async () => {
      b.disabled = true;
      try { shop = await buyItem(c.id, b.dataset.buy); preview = null; await applyOutfit(c); confetti(40); sfx("win"); toast(`🎉 ${itemById(b.dataset.buy).name} untuk Pipi!`); }
      catch (e) { toast(e.message); }
      draw();
    }));
    box.querySelectorAll("[data-puton]").forEach((b) => (b.onclick = async () => {
      try { shop = await toggleWear(c.id, b.dataset.puton); preview = null; await applyOutfit(c); sfx("pop"); } catch (e) { toast(e.message); }
      draw();
    }));
  };
  draw();
}

// ---------------------------------------------------------------- report
async function reportPage(el) {
  if (!store.children.length) { el.innerHTML = `<div class="wrap page"><div class="alert info">Tiada profil anak lagi. <a href="#/anak?baru=1">Tambah sekarang</a></div></div>`; return; }
  const cats = { sekolah: "🎒 Sekolah (Tahun 1–6)", games: "🎮 Games Online", peta: "🗺️ Peta Kartun", buku: "📚 Buku Cerita", pensel: "🖍️ Pensel Warna", rutin: "🌞 Rutin" };
  el.innerHTML = `<div class="wrap page stack">
    <div class="pagehead"><a class="back" href="#/ibubapa" aria-label="Kembali ke Ringkasan">←</a><h1>Laporan Kemajuan</h1></div>
    <p class="small muted">Semua angka dikira daripada aktiviti yang benar-benar direkodkan. Laporan ini menunjukkan latihan, bukan penilaian rasmi penguasaan.</p>
    <div data-kids class="stack"></div>
    <button class="btn ghost no-print" data-print>🖨️ Cetak laporan</button>
  </div>`;
  const box = el.querySelector("[data-kids]");
  for (const c of store.children) {
    const card = document.createElement("div");
    card.className = "card stack";
    card.innerHTML = `<div class="loading" style="padding:20px 0"><div class="spin"></div>Memuatkan ${esc(c.name)}…</div>`;
    box.appendChild(card);
    let attempts = [];
    let failed = false;
    let reviewItems = [];
    try { [attempts, reviewItems] = await Promise.all([store.attempts(c.id), loadReview(c.id).catch(() => [])]); } catch (e) { console.warn(e); failed = true; }
    if (!card.isConnected) return;
    const rows = Object.values(store.progress[c.id] || {}).sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""));
    const total = rows.reduce((s, r) => s + r.stars, 0);
    const L = levelInfo(store.xpOf(c.id));
    const wk = weeklyProgress(attempts, c.weekly_goal || 5);
    const by = Object.keys(cats).map((k) => { const rr = rows.filter((r) => r.category === k); return { k, n: rr.length, s: rr.reduce((a, r) => a + r.stars, 0), max: rr.length * 3 }; }).filter((b) => b.n);
    const weak = weakSpots(attempts);
    const lowStars = rows.filter((r) => r.stars <= 1 && r.category !== "rutin").slice(0, 5);
    const recs = recommendations({ child: c, progress: store.progress[c.id] || {}, attempts, catalog: { ...CATALOG, school: schoolCatalog(c) }, isPublished: (f) => store.isPublished(f) });
    card.innerHTML = `
      <div class="row"><span style="font-size:2.4rem">${esc(c.avatar || "🧒")}</span><div class="grow"><h2 style="margin:0">${esc(c.name)}</h2><span class="muted small">${c.age ? esc(c.age) + " tahun · " : ""}Tahap ${L.level} ${esc(levelTitle(L.level))}</span></div></div>
      ${failed ? `<div class="alert">Sejarah aktiviti tidak dapat dimuat. Angka di bawah mungkin tidak lengkap.</div>` : ""}
      <div class="grid">
        <div class="panel center"><div class="kpi">⭐ ${total}</div><div class="small muted">Jumlah bintang</div></div>
        <div class="panel center"><div class="kpi">${store.xpOf(c.id)}</div><div class="small muted">XP</div></div>
        <div class="panel center"><div class="kpi">${rows.length}</div><div class="small muted">Aktiviti dicuba</div></div>
        <div class="panel center"><div class="kpi">${attempts.length}${attempts.length >= 200 ? "+" : ""}</div><div class="small muted">Percubaan direkod</div></div>
      </div>
      <div class="periods">${[["Minggu ini (7 hari)", 7], ["Bulan ini (30 hari)", 30]].map(([t, d]) => { const p = periodSummary(attempts, d); return `<section class="period"><h3>${t}</h3>
        <dl><div><dt>Aktiviti</dt><dd>${p.count}</dd></div><div><dt>Minit direkod</dt><dd>${p.minutes}</dd></div><div><dt>Bintang</dt><dd>${p.starsEarned}</dd></div><div><dt>Hari aktif</dt><dd>${p.activeDays}/${d}</dd></div></dl>
        <p class="small muted">Tempoh sebelumnya: ${p.prevCount} aktiviti · ${p.prevMinutes} min</p></section>`; }).join("")}</div>
      ${attempts.length ? `<div><b>Aktiviti sehari (30 hari)</b>${barChart(dailySeries(attempts, 30), { key: "count", unit: "aktiviti" })}</div>` : ""}
      <div>
        <div class="row between"><b>🎯 Matlamat minggu ini</b>
          <label class="small no-print">Sasaran <select class="input" data-goal style="width:auto;padding:4px 8px;display:inline-block" aria-label="Sasaran aktiviti seminggu">${[3, 5, 7, 10, 14, 20, 30].map((g) => `<option ${g === (c.weekly_goal || 5) ? "selected" : ""}>${g}</option>`).join("")}</select> aktiviti</label></div>
        <div class="progress" style="margin-top:6px"><i style="width:${wk.pct}%"></i></div>
        <p class="small muted" style="margin:4px 0 0">${wk.count} / ${wk.goal} aktiviti sejak Isnin${wk.reached ? " — sasaran tercapai 🎉" : ""}</p>
      </div>
      ${schoolReportHtml(schoolReport({ child: c, starsOf: (id) => store.starsOf(id, c.id), attempts, reviewItems }), c.name)}
      ${by.length ? `<div>${by.map((b) => `<div style="margin-bottom:10px"><div class="row between small"><b>${cats[b.k]}</b><span>${b.n} aktiviti · ⭐ ${b.s}${b.k === "rutin" ? "" : "/" + b.max}</span></div><div class="bar"><i style="width:${b.max ? (b.s / b.max) * 100 : 0}%"></i></div></div>`).join("")}</div>` : `<p class="muted">Belum ada aktiviti. Jom mula dengan cadangan di bawah!</p>`}
      ${weak.length || lowStars.length ? `<div class="alert info small"><b>Perlu lebih latihan</b>
        <ul style="margin:6px 0 0;padding-left:18px">${weak.map((w) => `<li>${esc(familyLabel(w.family))}: ${w.wrong}/${w.answered} jawapan salah (14 hari)${w.examples.length ? ` — cth: <i>${w.examples.map(esc).join("; ")}</i>` : ""}</li>`).join("")}
        ${lowStars.map((r) => `<li>${esc(activityLabel(r.activity_id))}: bintang terbaik ${r.stars}/3</li>`).join("")}</ul></div>` : ""}
      ${recs.length ? `<div><b>✨ Cadangan seterusnya</b><div class="stack" style="margin-top:6px">${recs.map((r) => `<a class="rec" href="${r.href}"><span class="e">${r.emoji}</span><span class="grow"><b>${esc(r.title)}</b><span class="small muted" style="display:block">${esc(r.reason)}</span></span></a>`).join("")}</div></div>` : ""}
      <details><summary style="font-weight:800;cursor:pointer">Percubaan terkini</summary>
        <div class="table-scroll" style="margin-top:8px"><table class="report-table"><thead><tr><th>Tarikh</th><th>Aktiviti</th><th>Markah</th><th>Bintang</th><th>XP</th></tr></thead>
        <tbody>${attempts.slice(0, 25).map((a) => `<tr><td>${new Date(a.created_at).toLocaleDateString("ms-MY")}</td><td>${esc(activityLabel(a.activity_id))}</td><td>${a.answers ? `${a.score}/${a.total}` : "—"}</td><td>${"⭐".repeat(a.stars) || "—"}</td><td>+${a.xp}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">Belum ada percubaan.</td></tr>`}</tbody></table></div>
      </details>
      ${attempts.length ? `<button class="btn sm ghost no-print" data-csv>⬇️ Muat turun CSV (${attempts.length} percubaan)</button>` : ""}`;
    card.querySelector("[data-csv]")?.addEventListener("click", () => downloadCsv(c, attempts));
    card.querySelector("[data-goal]").onchange = async (e) => {
      const goal = Number(e.target.value);
      e.target.disabled = true;
      try { await store.updateChild(c.id, { weekly_goal: goal }); toast("Sasaran mingguan dikemas kini"); reportPage(el); }
      catch (ex) { toast(ex.message); e.target.disabled = false; }
    };
  }
}
// ---------------------------------------------------------------- settings
// ---------------------------------------------------------------- parental gate
let gateFails = 0, gateLockedUntil = 0;
function parentGate(el) {
  let ch = makeChallenge();
  el.innerHTML = `<div class="wrap page" style="max-width:520px">
    <div class="card pad-lg center gate">
      <div class="gate-ic" aria-hidden="true">🔒</div>
      <h1>Untuk ibu bapa sahaja</h1>
      <p class="muted">Bahagian ini untuk orang dewasa. Jawab soalan di bawah untuk teruskan.</p>
      <form data-gate novalidate>
        <label for="gate-a" class="gate-q" data-q></label>
        <input id="gate-a" class="input gate-in" name="a" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="3" required>
        <div class="alert" data-err hidden></div>
        <button class="btn block" type="submit">Teruskan</button>
      </form>
      <a class="btn ghost block" href="#/app" style="margin-top:10px">← Kembali bermain</a>
    </div></div>`;
  const f = el.querySelector("[data-gate]");
  const err = el.querySelector("[data-err]");
  const ask = () => { el.querySelector("[data-q]").textContent = `Berapakah ${ch.a} × ${ch.b}?`; f.a.value = ""; };
  ask();
  f.onsubmit = (e) => {
    e.preventDefault();
    const wait = Math.ceil((gateLockedUntil - Date.now()) / 1000);
    if (wait > 0) { err.textContent = `Terlalu banyak cubaan. Cuba lagi dalam ${wait} saat.`; err.hidden = false; return; }
    if (checkAnswer(ch, f.a.value)) { gateFails = 0; markParent(); render(); return; }
    gateFails++;
    if (gateFails >= LOCK_AFTER) { gateFails = 0; gateLockedUntil = Date.now() + LOCK_MS; }
    err.textContent = "Jawapan kurang tepat. Cuba soalan baharu ini.";
    err.hidden = false;
    ch = makeChallenge();
    ask();
    f.a.focus();
  };
  f.a.focus();
}

function deleteAccountDialog() {
  modal(`<h2 style="font-size:1.3rem">Padam akaun selama-lamanya?</h2>
    <p>Semua profil anak (${store.children.length}), bintang, kemajuan, planner & jurnal untuk <b>${esc(store.user.email)}</b> akan dipadam. Ia tidak boleh dipulihkan.</p>
    <form data-delf novalidate>
      <label class="f"><span>Taip <b>PADAM</b> untuk mengesahkan</span><input class="input" name="c" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
      <div class="alert" data-err hidden></div>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost sm" type="button" data-no>Batal</button><button class="btn sm danger-solid" type="submit" disabled data-yes>Padam akaun</button></div>
    </form>`, { onMount: (m, close) => {
    const f = m.querySelector("[data-delf]");
    const yes = m.querySelector("[data-yes]");
    const err = m.querySelector("[data-err]");
    f.c.oninput = () => (yes.disabled = f.c.value.trim().toUpperCase() !== "PADAM");
    m.querySelector("[data-no]").onclick = close;
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (yes.disabled) return;
      yes.disabled = true;
      err.hidden = true;
      try {
        closeGate();
        await store.deleteAccount();
        close();
        toast("Akaun dan semua data telah dipadam. Terima kasih kerana mencuba Ilmora 💛", 3500);
        go("/");
      } catch (ex) { err.textContent = `Tidak dapat memadam akaun: ${ex.message}`; err.hidden = false; yes.disabled = false; }
    };
  } });
}

function settingsPage(el) {
  el.innerHTML = `<div class="wrap page stack" style="max-width:640px">
    <div class="pagehead"><a class="back" href="#/ibubapa" aria-label="Kembali ke Ringkasan">←</a><h1>Akaun & Tetapan</h1></div>
    <div class="card stack">
      <label class="check"><input type="checkbox" data-sound ${isSoundOn() ? "checked" : ""}><span>🔔 Kesan bunyi</span></label>
      <label class="check"><input type="checkbox" data-speak ${autoSpeakOn() ? "checked" : ""}><span>🗣️ Baca soalan secara automatik</span></label>
      <label class="check"><input type="checkbox" data-gate-on ${gateEnabled() ? "checked" : ""}><span>🔒 Pintu ibu bapa <span class="small muted" style="display:block">Soalan dewasa sebelum Zon Ibu, laporan, tetapan & profil anak</span></span></label>
      <button class="btn sm ghost" data-lock>🔐 Kunci zon ibu bapa sekarang</button>
    </div>
    <div class="card">
      <h2 class="h3">Akaun</h2>
      <p><b>${esc(store.user.name)}</b><br><span class="muted">${esc(store.user.email)}</span></p>
      <p class="small muted">Mod: ${store.trial ? `🧪 Cuba — data dalam peranti ini sahaja. <a href="#/daftar">Simpan ke akaun</a>` : store.mode === "cloud" ? "☁️ Awan (Supabase) — data disegerakkan" : "🧪 Demo — data dalam pelayar ini sahaja"}</p>
      <div class="row"><a class="btn sm ghost" href="#/anak">👨‍👩‍👧 Urus profil anak</a><a class="btn sm grape" href="#/admin" data-admin hidden>🛠️ Pentadbiran kandungan</a><button class="btn sm" data-out>Log keluar</button></div>
    </div>
    <div class="card">
      <h2 class="h3">Pasang sebagai App 📱</h2>
      ${installMode() === "installed" ? `<p class="small">✅ Ilmora sudah dipasang di peranti ini.</p>` : installCard()}
    </div>
    <div class="card" data-fbcard hidden>
      <h2 class="h3">💬 Maklum balas pilot</h2>
      <div class="row"><button class="btn sm lime" data-fb>Hantar maklum balas</button><a class="btn sm ghost" href="#/maklum-balas" data-fbadmin hidden>📋 Lihat semua maklum balas</a></div>
    </div>
    <div class="card danger">
      <h2 class="h3">🗑️ Padam akaun</h2>
      <p class="small">Padam akaun ini bersama <b>semua</b> data: profil anak, bintang, kemajuan, planner & jurnal. Tindakan ini <b>tidak boleh dibatalkan</b>.</p>
      <button class="btn sm ghost danger-btn" data-delacct>Padam akaun saya…</button>
    </div>
    <p class="small muted center"><a href="#/privasi">Polisi Privasi</a> · Ilmora · v2.1 · ${todayKey()}</p>
  </div>`;
  el.querySelector("[data-sound]").onchange = (e) => setSound(e.target.checked);
  el.querySelector("[data-speak]").onchange = (e) => setAutoSpeak(e.target.checked);
  el.querySelector("[data-gate-on]").onchange = (e) => { setGateEnabled(e.target.checked); toast(e.target.checked ? "Pintu ibu bapa dihidupkan 🔒" : "Pintu ibu bapa dimatikan"); };
  el.querySelector("[data-lock]").onclick = () => { closeGate(); toast("Zon ibu bapa dikunci 🔐"); go("/app"); };
  el.querySelector("[data-delacct]").onclick = () => deleteAccountDialog();
  el.querySelector("[data-out]").onclick = async () => { closeGate(); await store.signOut(); toast("Anda telah log keluar"); go("/"); };
  store.isAdmin().then((yes) => { const a = el.querySelector("[data-admin]"); if (yes && a) a.hidden = false; });
  feedbackBackend().then(async (be) => {
    if (!be) return;
    el.querySelector("[data-fbcard]").hidden = false;
    if (be.kind === "claude" && (await be.user.isOwner())) el.querySelector("[data-fbadmin]").hidden = false;
  });
  bindInstall(el);
}

// ---------------------------------------------------------------- admin (content publishing)
async function adminPage(el) {
  if (!(await store.isAdmin())) {
    el.innerHTML = `<div class="wrap page"><div class="card pad-lg center"><div style="font-size:3rem">🔒</div><h1>Akses ditolak</h1><p>Halaman ini hanya untuk pentadbir kandungan.${store.mode === "demo" ? " (Tidak tersedia dalam Mod Demo.)" : ""}</p><a class="btn" href="#/app">Kembali</a></div></div>`;
    return;
  }
  await store.loadCatalog();
  const rows = [...(store.catalog?.values() || [])];
  const groups = { games: "🎮 Games", peta: "🗺️ Peta", buku: "📚 Buku", pensel: "🖍️ Pensel", rutin: "🌞 Rutin" };
  el.innerHTML = `<div class="wrap page stack">
    <div class="pagehead"><a class="back" href="#/tetapan" aria-label="Kembali">←</a><h1>Pentadbiran Kandungan</h1></div>
    <div class="card"><h2 style="font-size:1.15rem">📊 Penggunaan</h2><div data-stats class="small muted">Memuatkan…</div><p class="small muted" style="margin:8px 0 0">Bilangan sahaja — tiada nama, emel atau jawapan anak.</p></div>
    <div class="alert info small">Aktiviti yang dinyahterbit disembunyikan daripada semua pengguna dan tidak boleh direkod (dikuatkuasa oleh pangkalan data). Setiap perubahan direkod dalam log audit.</div>
    ${Object.entries(groups).map(([k, label]) => `<div class="card"><h2 style="font-size:1.15rem">${label}</h2><div class="stack">${rows.filter((r) => r.category === k).map((r) => `
      <label class="check"><input type="checkbox" data-pub="${esc(r.id)}" ${r.published ? "checked" : ""}><span class="grow">${esc(r.title)} <span class="small muted">${esc(r.id)}</span></span><span class="small" data-state="${esc(r.id)}">${r.published ? "Diterbitkan" : "Tersembunyi"}</span></label>`).join("")}</div></div>`).join("")}
    <div class="card"><h2 style="font-size:1.15rem">🧾 Log audit terkini</h2><div data-audit class="small muted">Memuatkan…</div></div>
  </div>`;
  (async () => {
    const box = el.querySelector("[data-stats]");
    try {
      const st = await store.adminStats();
      const tiles = [["👨‍👩‍👧 Keluarga", st.families, `+${st.new_families_7d} minggu ini`], ["🧒 Anak", st.children, `${st.active_children_7d} aktif 7 hari`],
        ["📱 Peranti anak", st.devices, ""], ["✅ Aktiviti", st.attempts_total, `${st.active_families_7d} keluarga aktif 7 hari`]];
      const max = Math.max(1, ...st.daily.map((d) => d.attempts));
      const cats = Object.entries(st.categories || {}).sort((a, b) => b[1] - a[1]);
      box.className = "";
      box.innerHTML = `<div class="stat-tiles">${tiles.map(([l, n, sub]) => `<div class="stat-tile"><span class="small muted">${l}</span><b>${Number(n).toLocaleString("ms-MY")}</b>${sub ? `<span class="small muted">${sub}</span>` : ""}</div>`).join("")}</div>
        <h3 class="small" style="margin:14px 0 6px">Aktiviti sehari (14 hari)</h3>
        ${st.daily.length ? `<div class="mini-bars" role="img" aria-label="Aktiviti sehari">${st.daily.map((d) => `<div class="mb" title="${esc(d.day)}: ${d.attempts} aktiviti, ${d.children} anak"><i style="height:${Math.max(4, Math.round((d.attempts / max) * 100))}%"></i><span>${esc(d.day.slice(8))}</span></div>`).join("")}</div>` : `<p class="small muted">Belum ada aktiviti.</p>`}
        ${cats.length ? `<p class="small muted" style="margin-top:10px">30 hari: ${cats.map(([k, n]) => `${esc(k)} ${n}`).join(" · ")}</p>` : ""}`;
    } catch (e) { box.textContent = "Statistik tidak dapat dimuat: " + e.message; }
  })();
  const loadAudit = async () => {
    const box = el.querySelector("[data-audit]");
    try {
      const a = await store.adminAudit();
      box.innerHTML = a.length ? `<div class="table-scroll"><table class="report-table"><thead><tr><th>Masa</th><th>Aktiviti</th><th>Perubahan</th></tr></thead><tbody>${a.map((x) => `<tr><td>${new Date(x.created_at).toLocaleString("ms-MY")}</td><td>${esc(x.row_id)}</td><td>${x.old_value?.published !== x.new_value?.published ? (x.new_value?.published ? "Diterbitkan" : "Disembunyikan") : "Dikemas kini"}</td></tr>`).join("")}</tbody></table></div>` : "Tiada perubahan lagi.";
    } catch (e) { box.textContent = "Log audit tidak dapat dimuat: " + e.message; }
  };
  el.querySelectorAll("[data-pub]").forEach((cb) => (cb.onchange = async () => {
    const id = cb.dataset.pub, want = cb.checked;
    cb.disabled = true;
    try {
      await store.setPublished(id, want);
      el.querySelector(`[data-state="${CSS.escape(id)}"]`).textContent = want ? "Diterbitkan" : "Tersembunyi";
      toast(want ? "Aktiviti diterbitkan" : "Aktiviti disembunyikan");
      loadAudit();
    } catch (e) { cb.checked = !want; toast(e.message); }
    finally { cb.disabled = false; }
  }));
  loadAudit();
}

// ---------------------------------------------------------------- screen-time rest screen
function restScreen(el, c) {
  el.innerHTML = `<div class="wrap page"><section class="card rest center" aria-live="polite">
    <div class="rest-art">${mascot("happy", 130, "bob")}</div>
    <h1>Masa rehat, ${esc(c.name)}! 🌙</h1>
    <p class="lead">Hebat! Hari ini kamu sudah belajar selama <b>${fmtMin(usedToday(c.id))}</b>. Jom rehatkan mata.</p>
    <ul class="rest-ideas" aria-label="Idea aktiviti rehat"><li>💧 Minum air</li><li>📖 Baca buku</li><li>🤸 Bergerak & bermain di luar</li><li>🎨 Lukis di atas kertas</li></ul>
    <p class="small muted">Esok kita sambung lagi ya! Ibu atau bapa boleh menambah masa jika perlu.</p>
    ${store.device ? `<p class="small muted">Ibu bapa boleh tambah masa dari telefon mereka (Kawalan), kemudian tekan butang di bawah.</p><button class="btn ghost" data-recheck>🔄 Semak semula</button>`
      : `<button class="btn ghost" data-extend>🔒 Ibu bapa: tambah 15 minit</button>`}
  </section></div>`;
  const rc = el.querySelector("[data-recheck]");
  if (rc) { rc.onclick = async () => { rc.disabled = true; try { await store.load(); } catch (e) { toast(e.message); } render(); }; return; }
  el.querySelector("[data-extend]").onclick = () => {
    let ch = makeChallenge();
    modal(`<h2 style="font-size:1.2rem">Pengesahan ibu bapa</h2><form data-x novalidate><label class="f"><span>Berapakah ${ch.a} × ${ch.b}?</span><input class="input" name="a" inputmode="numeric" autocomplete="off" maxlength="3"></label><div class="alert" data-err hidden></div><div class="row" style="justify-content:flex-end"><button class="btn ghost sm" type="button" data-no>Batal</button><button class="btn sm" type="submit">Tambah 15 minit</button></div></form>`, { onMount: (m, close) => {
      const f = m.querySelector("[data-x]");
      m.querySelector("[data-no]").onclick = close;
      f.a.focus();
      f.onsubmit = (e) => {
        e.preventDefault();
        if (!checkAnswer(ch, f.a.value)) { const er = m.querySelector("[data-err]"); er.textContent = "Jawapan kurang tepat."; er.hidden = false; return; }
        extendToday(c.id, 15); store.shareLimit(c.id, limitOf(c.id)); close(); toast("+15 minit ditambah ✅"); render();
      };
    } });
  };
}

// ---------------------------------------------------------------- boot
window.addEventListener("hashchange", render);
window.addEventListener("online", async () => {
  if (!store.user || !store.offline) return;
  try { await store.flushOutbox(); await store.load(); if (!document.body.classList.contains("focus")) render(); } catch {}
});
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-fb]")) { e.preventDefault(); openFeedback(); }
  else if (e.target.closest("[data-print]")) { e.preventDefault(); window.print(); }
});
store.init().then(render);
setInterval(() => store.syncUsage(), 120000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") store.syncUsage({ force: true }); });
startTracker(() => ({ childId: store.user ? store.activeChild?.id : null, kidsMode: document.body.classList.contains("mode-kids") }), {
  onWarn: (_id, left) => toast(`⏳ Tinggal ${fmtMin(left)} lagi masa bermain hari ini`, 4000),
  // never interrupt a game in progress: the rest screen appears when the child next changes page
  onLimit: () => { const b = document.body.classList; if (b.contains("mode-kids") && !b.contains("focus") && !document.querySelector(".rest")) render(); },
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
