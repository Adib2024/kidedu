// Parent Mode: overview dashboard and parental controls.
// Every figure is computed from the child's recorded attempts & progress (js/analytics.js); nothing is estimated.
import { store } from "../store.js";
import { esc, toast, isSoundOn, setSound } from "../util.js";
import { autoSpeakOn, setAutoSpeak } from "../engine.js";
import { levelInfo, levelTitle, streak, weakSpots } from "../progression.js";
import { gradeOf, gradeLabel } from "../school/curriculum.js";
import { learningProfile } from "../school/smart.js";
import { dailySeries, periodSummary, categoryProgress, strengths, gameCompletion, minutesOf, attemptsCsv, weeklyNote } from "../analytics.js";
import { activityLabel, familyLabel, CATEGORY_LABEL } from "../labels.js";
import { earnedBadges } from "../badges.js";
import { gateEnabled, setGateEnabled, closeGate } from "../gate.js";
import { qrSvg } from "../qr.js";
import { LIMIT_CHOICES, limitOf, setLimit, usageOf, usedToday, remaining, fmtMin } from "../screentime.js";
import { installCard, bindInstall } from "../install.js";

const CAT_COLOR = { sekolah: "#6366f1", games: "#0ea5e9", peta: "#ec4899", buku: "#f59e0b", pensel: "#8b5cf6", rutin: "#10b981" };
const pickKey = "ppl_parent_child";
const chosenChild = () => {
  let id; try { id = sessionStorage.getItem(pickKey); } catch {}
  return store.children.find((k) => k.id === id) || store.activeChild || store.children[0];
};
const choose = (id) => { try { sessionStorage.setItem(pickKey, id); } catch {} };

const delta = (cur, prev) => {
  if (!prev && !cur) return `<span class="delta flat">—</span>`;
  if (!prev) return `<span class="delta up">baharu</span>`;
  const d = Math.round(((cur - prev) / prev) * 100);
  return `<span class="delta ${d > 0 ? "up" : d < 0 ? "down" : "flat"}">${d > 0 ? "▲" : d < 0 ? "▼" : "•"} ${Math.abs(d)}% <span class="sr-only">berbanding tempoh sebelumnya</span></span>`;
};

/** Accessible SVG bar chart: values with labels; a table copy is kept for screen readers. */
export function barChart(series, { key = "count", unit = "aktiviti", color = "#6366f1", h = 150 } = {}) {
  const max = Math.max(1, ...series.map((d) => d[key]));
  const w = 100 / series.length;
  return `<figure class="chart">
    <svg viewBox="0 0 100 ${h / 2}" preserveAspectRatio="none" class="bars" aria-hidden="true">
      ${[0.25, 0.5, 0.75].map((f) => `<line x1="0" x2="100" y1="${(h / 2) * f}" y2="${(h / 2) * f}" class="grid-l"/>`).join("")}
      ${series.map((d, i) => { const bh = (d[key] / max) * (h / 2 - 4); return `<rect x="${i * w + w * 0.18}" width="${w * 0.64}" y="${h / 2 - bh}" height="${Math.max(bh, d[key] ? 1 : 0)}" rx="1.2" fill="${d.today ? color : color + "b3"}"><title>${d.day}: ${d[key]} ${unit}</title></rect>`; }).join("")}
    </svg>
    <div class="bar-labels" aria-hidden="true">${series.map((d, i) => `<span class="${d.today ? "today" : ""}">${series.length > 14 && i % 5 && i !== series.length - 1 ? "" : d.label}</span>`).join("")}</div>
    <table class="sr-only"><caption>${unit} sehari</caption><tbody>${series.map((d) => `<tr><th>${d.day}</th><td>${d[key]} ${unit}</td></tr>`).join("")}</tbody></table>
  </figure>`;
}

export async function parentHome(el, _p, query) {
  if (!store.children.length) { el.innerHTML = `<div class="pwrap"><div class="pcard empty"><h1>Selamat datang 👋</h1><p>Tambah profil anak untuk mula memantau pembelajaran.</p><a class="btn" href="#/anak?baru=1">Tambah anak</a></div></div>`; return; }
  const c = query.anak ? store.children.find((k) => k.id === query.anak) || chosenChild() : chosenChild();
  choose(c.id);
  const range = query.julat === "30" ? 30 : 7;
  el.innerHTML = `<div class="pwrap">
    <div class="phead">
      <div><h1>Ringkasan pembelajaran</h1><p class="pmuted">Data sebenar daripada aktiviti yang direkodkan · ${store.mode === "cloud" && !store.trial ? "disegerakkan ke akaun" : "disimpan dalam peranti ini"}</p></div>
      <div class="seg" role="group" aria-label="Tempoh">${[7, 30].map((d) => `<a href="#/ibubapa?julat=${d}" class="${d === range ? "on" : ""}" ${d === range ? 'aria-current="true"' : ""}>${d} hari</a>`).join("")}</div>
    </div>
    ${store.children.length > 1 ? `<div class="kidtabs" role="tablist" aria-label="Pilih anak">${store.children.map((k) => `<a role="tab" href="#/ibubapa?anak=${k.id}${range === 30 ? "&julat=30" : ""}" aria-selected="${k.id === c.id}" class="${k.id === c.id ? "on" : ""}"><span aria-hidden="true">${esc(k.avatar || "🧒")}</span>${esc(k.name)}</a>`).join("")}</div>` : ""}
    <div data-dash>${skeleton()}</div>
  </div>`;
  let attempts = [], failed = false;
  try { attempts = await store.attempts(c.id); } catch (e) { console.warn(e); failed = true; }
  const box = el.querySelector("[data-dash]");
  if (!box?.isConnected) return;
  const rows = Object.values(store.progress[c.id] || {});
  const sum = periodSummary(attempts, range);
  const series = dailySeries(attempts, range);
  const cats = categoryProgress(rows);
  const st = streak(attempts);
  const strong = strengths(rows);
  const weak = weakSpots(attempts);
  const prof = learningProfile(attempts);
  const games = gameCompletion((id) => store.starsOf(id, c.id));
  const L = levelInfo(store.xpOf(c.id));
  const badges = earnedBadges(rows, store.totalStars(c.id));
  const lim = remaining(c.id);
  const device = usageOf(c.id);
  const deviceMin = Math.round(series.reduce((s, d) => s + (device[d.day] || 0), 0) / 60);
  const totalMin = minutesOf(attempts);
  const completed = rows.filter((r) => r.stars > 0).length;
  const capped = attempts.length >= 200;
  const week = weeklyNote({ name: c.name, sum: periodSummary(attempts, 7), strong, weak, streakNow: st.current, label: familyLabel });

  box.innerHTML = `
    ${failed ? `<div class="palert">Sejarah aktiviti tidak dapat dimuat (semak internet). Angka mungkin tidak lengkap.</div>` : ""}
    <section class="pcard kidsum">
      <span class="kav" aria-hidden="true">${esc(c.avatar || "🧒")}</span>
      <div class="grow"><h2>${esc(c.name)}</h2><p class="pmuted">${c.age ? `${esc(c.age)} tahun · ` : ""}${esc(gradeLabel(gradeOf(c)))} · Tahap ${L.level} ${esc(levelTitle(L.level))} · ${badges.length} lencana</p></div>
      <a class="btn sm ghost" href="#/laporan">Laporan penuh →</a>
    </section>

    <section class="pcard weekly" aria-labelledby="wk-h">
      <div class="pcard-h"><h2 id="wk-h">📝 Minggu ini</h2><button class="btn sm ghost" data-share-week>📤 Kongsi</button></div>
      <ul class="wk-lines">${week.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
    </section>
    <section class="kpis" aria-label="Petunjuk utama (${range} hari)">
      <div class="kpi-c"><span class="kl">Aktiviti selesai</span><b>${sum.count}</b>${delta(sum.count, sum.prevCount)}<small>${range} hari lepas</small></div>
      <div class="kpi-c"><span class="kl">Masa belajar direkod</span><b>${sum.minutes}<i> min</i></b>${delta(sum.minutes, sum.prevMinutes)}<small>${sum.timed}/${sum.count} aktiviti bermasa</small></div>
      <div class="kpi-c"><span class="kl">Bintang diperoleh</span><b>${sum.starsEarned}</b><small>daripada ${sum.count} percubaan</small></div>
      <div class="kpi-c"><span class="kl">Konsisten</span><b>${sum.activeDays}<i>/${range} hari</i></b><small>🔥 ${st.current} hari berturut · terbaik ${st.best}</small></div>
    </section>

    <div class="pgrid">
      <section class="pcard span2">
        <div class="pcard-h"><h3>Aktiviti sehari</h3><span class="pmuted small">${sum.from} → ${sum.to}</span></div>
        ${sum.count ? barChart(series, { key: "count", unit: "aktiviti" }) : `<p class="pmuted">Tiada aktiviti dalam ${range} hari lepas.</p>`}
      </section>
      <section class="pcard">
        <div class="pcard-h"><h3>Masa skrin${store.mode === "cloud" && !store.trial ? " (semua peranti)" : " (peranti ini)"}</h3></div>
        <p class="big-n">${fmtMin(usedToday(c.id) )}<small> hari ini</small></p>
        <p class="pmuted small">${deviceMin} min dalam ${range} hari · ${lim == null ? "Tiada had harian" : `Baki hari ini: ${fmtMin(lim)}`}</p>
        <a class="btn sm ghost" href="#/kawalan">Tetapkan had →</a>
      </section>

      <section class="pcard profile" data-profile>
        <div class="pcard-h"><h3>Profil pembelajaran</h3><span class="pmuted small">30 hari · data sebenar</span></div>
        ${prof ? `<dl class="pfacts">
          <div><dt>Masa paling aktif</dt><dd>${esc(prof.when.band || "—")}${prof.when.day ? ` · selalunya hari ${esc(prof.when.day)}` : ""}</dd></div>
          <div><dt>Rentak menjawab</dt><dd>${prof.pace ? `${prof.pace.secPerQ} saat / soalan <small class="pmuted">(${esc(prof.pace.label)})</small>` : "—"}</dd></div>
          <div><dt>Trend ketepatan</dt><dd>${prof.trend.delta != null ? `${prof.trend.now}% minggu ini <small class="${prof.trend.delta >= 0 ? "up" : "down"}">${prof.trend.delta >= 0 ? "▲" : "▼"} ${Math.abs(prof.trend.delta)}%</small>` : prof.trend.now != null ? `${prof.trend.now}% minggu ini` : "Perlu ≥ 10 jawapan seminggu"}</dd></div>
        </dl>
        ${prof.subjects.length ? prof.subjects.map((x) => `<div class="hbar"><div class="row between small"><b>${esc(x.emoji)} ${esc(x.title)}</b><span>${x.accuracy}% betul · ${x.answered} soalan</span></div><div class="track"><i style="width:${x.accuracy}%;background:${x.accuracy >= 80 ? "#16a34a" : x.accuracy >= 60 ? "#f59e0b" : "#ef4444"}"></i></div></div>`).join("") : `<p class="pmuted small">Ketepatan ikut subjek muncul selepas anak menjawab soalan Sekolah.</p>`}
        <p class="pmuted small">🧠 <b>Latihan Pintar Pipi</b> menggunakan data ini untuk memilih soalan: ulang kaji yang tiba masanya, bab yang lemah dan bab seterusnya.</p>`
        : `<p class="pmuted small">Profil akan muncul selepas sekurang-kurangnya 3 aktiviti dalam 30 hari.</p>`}
      </section>
      <section class="pcard">
        <div class="pcard-h"><h3>Kemajuan ikut kategori</h3></div>
        ${cats.length ? cats.map((k) => `<div class="hbar"><div class="row between small"><b>${esc(CATEGORY_LABEL[k.key])}</b><span>${k.activities} aktiviti · ⭐ ${k.stars}/${k.max}</span></div><div class="track"><i style="width:${k.pct}%;background:${CAT_COLOR[k.key]}"></i></div></div>`).join("") : `<p class="pmuted">Belum ada aktiviti.</p>`}
      </section>
      <section class="pcard">
        <div class="pcard-h"><h3>Kekuatan</h3></div>
        ${strong.length ? `<ul class="plist">${strong.map((s) => `<li><span class="dot ok"></span><span class="grow">${esc(familyLabel(s.family))}</span><b>${s.avg}⭐</b></li>`).join("")}</ul>` : `<p class="pmuted small">Akan muncul selepas anak mendapat 2–3 bintang dalam beberapa aktiviti sejenis.</p>`}
        <div class="pcard-h" style="margin-top:14px"><h3>Perlu latihan</h3></div>
        ${weak.length ? `<ul class="plist">${weak.slice(0, 4).map((w) => `<li><span class="dot warn"></span><span class="grow">${esc(familyLabel(w.family))}</span><span class="small pmuted">${w.wrong}/${w.answered} salah</span></li>`).join("")}</ul>` : `<p class="pmuted small">Tiada corak kesilapan ketara dalam 14 hari lepas.</p>`}
      </section>
      <section class="pcard">
        <div class="pcard-h"><h3>Games diselesaikan</h3><span class="pmuted small">${completed} aktiviti berbintang</span></div>
        ${games.length ? `<ul class="plist">${games.slice(0, 5).map((g) => `<li><span aria-hidden="true">${g.emoji}</span><span class="grow">${esc(g.title)}<span class="track sm"><i style="width:${g.pct}%"></i></span></span><span class="small">${g.done}/${g.total}</span></li>`).join("")}</ul>` : `<p class="pmuted small">Belum ada tahap games diselesaikan.</p>`}
      </section>

      <section class="pcard span2">
        <div class="pcard-h"><h3>Aktiviti terkini</h3><a class="small" href="#/laporan">Lihat semua</a></div>
        ${attempts.length ? `<ul class="recent">${attempts.slice(0, 8).map((a) => `<li><span class="cat" style="--cc:${CAT_COLOR[a.category] || "#64748b"}">${esc(CATEGORY_LABEL[a.category] || a.category)}</span><span class="grow">${esc(activityLabel(a.activity_id))}</span><span class="small">${a.answers ? `${a.score}/${a.total} · ` : ""}${"⭐".repeat(a.stars) || "—"}</span><time class="small pmuted" datetime="${a.created_at}">${new Date(a.created_at).toLocaleDateString("ms-MY", { day: "numeric", month: "short" })}</time></li>`).join("")}</ul>` : `<p class="pmuted">Belum ada aktiviti direkodkan.</p>`}
      </section>
      <section class="pcard">
        <div class="pcard-h"><h3>Laporan & eksport</h3></div>
        <p class="pmuted small">Jumlah keseluruhan: ${attempts.length}${capped ? "+" : ""} percubaan · ${totalMin} min direkod${capped ? " (200 terkini)" : ""}.</p>
        <div class="stack-s"><a class="btn sm block" href="#/laporan">📈 Laporan mingguan & bulanan</a><button class="btn sm ghost block" data-csv>⬇️ Muat turun CSV</button></div>
      </section>
    </div>
    <div class="pcard install-p">${installCard()}</div>`;
  box.querySelector("[data-csv]").onclick = () => downloadCsv(c, attempts);
  box.querySelector("[data-share-week]").onclick = async () => {
    const text = `Ilmora — ringkasan minggu ini (${c.name})\n• ${week.join("\n• ")}`;
    try {
      if (navigator.share) await navigator.share({ title: "Ringkasan Ilmora", text });
      else { await navigator.clipboard.writeText(text); toast("Ringkasan disalin — tampal dalam WhatsApp 📋"); }
    } catch (e) { if (e?.name !== "AbortError") toast("Tidak dapat dikongsi. Salin teks secara manual."); }
  };
  bindInstall(box);
}

export function downloadCsv(c, attempts) {
  const blob = new Blob([attemptsCsv(attempts, activityLabel)], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `ilmora-${c.name.replace(/[^\w-]+/g, "_")}-aktiviti.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("CSV dimuat turun ✅");
}

const skeleton = () => `<div class="skel-wrap" aria-hidden="true"><div class="skel h1"></div><div class="kpis">${"<div class=\"skel kpi\"></div>".repeat(4)}</div><div class="skel chart"></div></div><p class="sr-only" role="status">Memuatkan…</p>`;

export function controlsPage(el) {
  const draw = () => {
    el.innerHTML = `<div class="pwrap narrow">
      <div class="phead"><div><h1>Kawalan ibu bapa</h1><p class="pmuted">Had masa skrin turut dihantar ke peranti anak yang disambung. Tetapan lain disimpan dalam peranti ini.</p></div></div>

      <section class="pcard">
        <div class="pcard-h"><h2>⏱️ Had masa skrin harian</h2><span class="pill">Pilihan</span></div>
        <p class="pmuted small">Masa dikira apabila anak menggunakan Mod Anak pada peranti ini. Amaran mesra muncul 5 minit sebelum tamat, permainan yang sedang berjalan tidak diganggu, dan anda boleh menambah masa dengan pengesahan dewasa.</p>
        <div class="limits">${store.children.map((k) => {
          const l = limitOf(k.id).limit, left = remaining(k.id);
          return `<div class="limit-row">
            <span class="kav sm" aria-hidden="true">${esc(k.avatar || "🧒")}</span>
            <div class="grow"><b>${esc(k.name)}</b><div class="small pmuted">Hari ini: ${fmtMin(usedToday(k.id))}${left != null ? ` · baki ${fmtMin(left)}` : ""}</div></div>
            <label class="sr-only" for="lim-${k.id}">Had harian untuk ${esc(k.name)}</label>
            <select class="input sel" id="lim-${k.id}" data-limit="${k.id}">${LIMIT_CHOICES.map((m) => `<option value="${m}" ${m === l ? "selected" : ""}>${m ? `${m} minit` : "Tiada had"}</option>`).join("")}</select>
          </div>`; }).join("")}</div>
      </section>

      ${store.mode === "cloud" && !store.trial ? `<section class="pcard devices" data-devices>
        <div class="pcard-h"><h2>📱 Peranti anak</h2><span class="pill">Tanpa kata laluan anda</span></div>
        <p class="pmuted small">Anak boleh guna telefon/tablet sendiri tanpa emel & kata laluan anda. Peranti anak hanya ada Mod Anak — tiada laporan, tetapan atau Zon Ibu.</p>
        <div class="dev-way">
          <h4>🔑 Cara 1: Kod Keluarga <small class="pmuted">· sambung sekali, kekal tersambung</small></h4>
          <p class="pmuted small">Di peranti anak: buka Ilmora → <b>Log Masuk</b> → <b>🧒 Saya anak</b> → taip kod. Semua anak boleh main di peranti itu. Kod sah 10 minit & sekali guna sahaja.</p>
          <div data-code-box><button class="btn sm" data-code>✨ Jana Kod Keluarga</button></div>
        </div>
        <div class="dev-way">
          <h4>👤 Cara 2: Nama keluarga + PIN anak <small class="pmuted">· masuk sendiri di mana-mana peranti</small></h4>
          <p class="pmuted small">Setiap anak ada PIN 4 nombor sendiri dan hanya nampak profilnya. 5 kali salah → dikunci 15 minit.</p>
          <div data-pin-box><p class="pmuted small">Memuatkan…</p></div>
        </div>
        <div class="dev-way">
          <h4>📋 Peranti yang disambung</h4>
          <div data-dev-list><p class="pmuted small">Memuatkan…</p></div>
        </div>
      </section>` : ""}

      <section class="pcard">
        <div class="pcard-h"><h2>🔒 Keselamatan</h2></div>
        <label class="switch"><input type="checkbox" data-gate-on ${gateEnabled() ? "checked" : ""}><span><b>Pintu ibu bapa</b><small>Soalan dewasa sebelum Mod Ibu Bapa, laporan, tetapan & profil anak</small></span></label>
        <button class="btn sm ghost" data-lock>🔐 Kunci Mod Ibu Bapa sekarang</button>
        <p class="pmuted small" style="margin-top:10px">Mod Anak tiada pautan luar, iklan atau pembelian. Kedai Pipi hanya menggunakan bintang yang diperoleh semasa belajar.</p>
      </section>

      <section class="pcard">
        <div class="pcard-h"><h2>🎧 Pilihan pembelajaran</h2></div>
        <label class="switch"><input type="checkbox" data-sound ${isSoundOn() ? "checked" : ""}><span><b>Kesan bunyi</b><small>Bunyi betul/salah & sambutan</small></span></label>
        <label class="switch"><input type="checkbox" data-speak ${autoSpeakOn() ? "checked" : ""}><span><b>Baca soalan secara automatik</b><small>Sesuai untuk anak yang belum lancar membaca</small></span></label>
        <p class="pmuted small">Umur, Darjah dan avatar setiap anak diurus dalam <a href="#/anak">Profil Anak</a>. Sasaran aktiviti mingguan ditetapkan dalam <a href="#/laporan">Laporan</a>.</p>
      </section>

      <section class="pcard">
        <div class="pcard-h"><h2>🔔 Pemberitahuan</h2></div>
        <p class="pmuted small">Ilmora belum menghantar emel atau pemberitahuan. Semak Ringkasan atau Laporan untuk perkembangan terkini.</p>
      </section>
    </div>`;
    el.querySelectorAll("[data-limit]").forEach((s) => (s.onchange = () => {
      setLimit(s.dataset.limit, Number(s.value));
      store.shareLimit(s.dataset.limit, limitOf(s.dataset.limit));
      toast(Number(s.value) ? `Had harian: ${s.value} minit ✅` : "Had harian dimatikan");
      draw();
    }));
    el.querySelector("[data-gate-on]").onchange = (e) => { setGateEnabled(e.target.checked); toast(e.target.checked ? "Pintu ibu bapa dihidupkan 🔒" : "Pintu ibu bapa dimatikan"); };
    el.querySelector("[data-lock]").onclick = () => { closeGate(); toast("Mod Ibu Bapa dikunci 🔐"); location.hash = "/app"; };
    el.querySelector("[data-sound]").onchange = (e) => setSound(e.target.checked);
    el.querySelector("[data-speak]").onchange = (e) => setAutoSpeak(e.target.checked);
    if (el.querySelector("[data-devices]")) bindDevices(el);
  };
  draw();
  return () => clearInterval(codeTimer);
}

// ----- child devices (Kod Keluarga / family name + PIN) -----
let codeTimer;
const fmtCode = (c) => `${c.slice(0, 3)}-${c.slice(3)}`;
const ago = (iso) => {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  return m < 60 ? "baru-baru ini" : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`;
};
function bindDevices(el) {
  const codeBox = el.querySelector("[data-code-box]");
  const showCode = async (btn) => {
    btn.disabled = true;
    try {
      const { code, expires_at } = await store.createLinkCode();
      const end = new Date(expires_at).getTime();
      const link = `${location.origin}${location.pathname}#/masuk-anak?kod=${code}`;
      codeBox.innerHTML = `<div class="link-code" role="status"><b class="code" aria-label="Kod ${code.split("").join(" ")}">${fmtCode(code)}</b><span class="pmuted small" data-left></span></div>
        <div class="qr-box">${qrSvg(link, { px: 168, label: "Kod QR untuk menyambung peranti anak" })}<p class="pmuted small">Atau imbas kod QR ini dengan kamera telefon/tablet anak.</p></div>
        <button class="btn sm ghost" data-code>🔄 Kod baharu</button>`;
      const left = codeBox.querySelector("[data-left]");
      clearInterval(codeTimer);
      const tick = () => {
        const s = Math.max(0, Math.round((end - Date.now()) / 1000));
        left.textContent = s ? `Tamat dalam ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "Kod sudah tamat — jana yang baharu.";
        if (!s) { clearInterval(codeTimer); codeBox.querySelector(".code")?.classList.add("expired"); }
      };
      tick(); codeTimer = setInterval(tick, 1000);
      codeBox.querySelector("[data-code]").onclick = (e) => showCode(e.currentTarget);
    } catch (e) { toast(e.message); btn.disabled = false; }
  };
  codeBox.querySelector("[data-code]").onclick = (e) => showCode(e.currentTarget);
  loadPins(el);
  loadDevices(el);
}
async function loadPins(el) {
  const box = el.querySelector("[data-pin-box]");
  let fam;
  try { fam = await store.familyLogin(); } catch (e) { box.innerHTML = `<p class="alert small">${esc(e.message)}</p>`; return; }
  const has = new Set(fam.pins || []);
  box.innerHTML = `<form class="fam-form" data-fam>
      <label class="f"><span>Nama keluarga</span><input class="input" name="family" value="${esc(fam.family_name || "")}" placeholder="contoh: keluarga-adib" maxlength="30" autocapitalize="none" spellcheck="false"></label>
      <button class="btn sm" type="submit">Simpan</button>
    </form>
    <p class="pmuted small">3–30 huruf kecil, nombor atau tanda sempang. Jangan guna nama penuh anak.</p>
    ${fam.family_name ? `<div class="pin-rows">${store.children.map((k) => `<form class="limit-row" data-pin="${k.id}">
        <span class="kav sm" aria-hidden="true">${esc(k.avatar || "🧒")}</span>
        <div class="grow"><b>${esc(k.name)}</b><div class="small pmuted">${has.has(k.id) ? "✅ PIN sudah ditetapkan" : "Belum ada PIN"}</div></div>
        <label class="sr-only" for="pin-${k.id}">PIN baharu untuk ${esc(k.name)}</label>
        <input class="input pin-in" id="pin-${k.id}" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="••••" autocomplete="new-password">
        <button class="btn sm" type="submit">${has.has(k.id) ? "Tukar" : "Tetapkan"}</button>
        ${has.has(k.id) ? `<button class="btn sm ghost" type="button" data-nopin="${k.id}" aria-label="Buang PIN ${esc(k.name)}">Buang</button>` : ""}
      </form>`).join("")}</div>
      <p class="pmuted small">Di peranti anak: <b>🧒 Saya anak</b> → <b>Nama keluarga + PIN</b> → taip <b>${esc(fam.family_name)}</b> dan PIN anak.</p>` : `<p class="pmuted small">Tetapkan nama keluarga dahulu, kemudian PIN untuk setiap anak.</p>`}`;
  box.querySelector("[data-fam]").onsubmit = async (e) => {
    e.preventDefault();
    try { const r = await store.setFamilyName(e.target.family.value); toast(r.family_name ? `Nama keluarga: ${r.family_name} ✅` : "Log masuk PIN dimatikan"); loadPins(el); }
    catch (ex) { toast(ex.message); }
  };
  box.querySelectorAll("[data-pin]").forEach((f) => (f.onsubmit = async (e) => {
    e.preventDefault();
    const pin = f.pin.value.trim();
    if (!/^\d{4}$/.test(pin)) { toast("PIN mesti 4 nombor."); return; }
    try { await store.setChildPin(f.dataset.pin, pin); toast("PIN disimpan ✅ Beritahu anak secara peribadi."); loadPins(el); }
    catch (ex) { toast(ex.message); }
  }));
  box.querySelectorAll("[data-nopin]").forEach((b) => (b.onclick = async () => {
    try { await store.setChildPin(b.dataset.nopin, null); toast("PIN dibuang — peranti yang masuk dengan PIN itu diputuskan."); loadPins(el); loadDevices(el); }
    catch (ex) { toast(ex.message); }
  }));
}
async function loadDevices(el) {
  const box = el.querySelector("[data-dev-list]");
  let list;
  try { list = await store.childDevices(); } catch (e) { box.innerHTML = `<p class="alert small">${esc(e.message)}</p>`; return; }
  const name = (id) => store.children.find((k) => k.id === id)?.name || "Anak";
  box.innerHTML = list.length ? `<ul class="dev-list">${list.map((d) => `<li>
      <span class="dev-ic" aria-hidden="true">${d.method === "pin" ? "👤" : "🔑"}</span>
      <div class="grow"><b>${esc(d.label)}</b><div class="small pmuted">${d.child_id ? esc(name(d.child_id)) : "Semua anak"} · ${d.method === "pin" ? "PIN" : "Kod Keluarga"} · aktif ${ago(d.last_seen_at)}</div></div>
      <button class="btn sm ghost" data-revoke="${d.id}">Putuskan</button>
    </li>`).join("")}</ul>` : `<p class="pmuted small">Belum ada peranti anak disambung.</p>`;
  box.querySelectorAll("[data-revoke]").forEach((b) => (b.onclick = async () => {
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Pasti? Tekan lagi"; return; }
    b.disabled = true;
    try { await store.revokeDevice(b.dataset.revoke); toast("Peranti diputuskan 🔌"); loadDevices(el); }
    catch (ex) { toast(ex.message); b.disabled = false; }
  }));
}
