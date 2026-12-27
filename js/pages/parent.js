// Parent Mode: overview dashboard and parental controls.
// Every figure is computed from the child's recorded attempts & progress (js/analytics.js); nothing is estimated.
import { store } from "../store.js";
import { esc, toast, isSoundOn, setSound } from "../util.js";
import { autoSpeakOn, setAutoSpeak } from "../engine.js";
import { levelInfo, levelTitle, streak, weakSpots } from "../progression.js";
import { gradeOf, gradeLabel } from "../school/curriculum.js";
import { learningProfile } from "../school/smart.js";
import { dailySeries, periodSummary, categoryProgress, strengths, gameCompletion, minutesOf, attemptsCsv } from "../analytics.js";
import { activityLabel, familyLabel, CATEGORY_LABEL } from "../labels.js";
import { earnedBadges } from "../badges.js";
import { gateEnabled, setGateEnabled, closeGate } from "../gate.js";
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

  box.innerHTML = `
    ${failed ? `<div class="palert">Sejarah aktiviti tidak dapat dimuat (semak internet). Angka mungkin tidak lengkap.</div>` : ""}
    <section class="pcard kidsum">
      <span class="kav" aria-hidden="true">${esc(c.avatar || "🧒")}</span>
      <div class="grow"><h2>${esc(c.name)}</h2><p class="pmuted">${c.age ? `${esc(c.age)} tahun · ` : ""}${esc(gradeLabel(gradeOf(c)))} · Tahap ${L.level} ${esc(levelTitle(L.level))} · ${badges.length} lencana</p></div>
      <a class="btn sm ghost" href="#/laporan">Laporan penuh →</a>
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
        <div class="pcard-h"><h3>Masa skrin (peranti ini)</h3></div>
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
  bindInstall(box);
}

export function downloadCsv(c, attempts) {
  const blob = new Blob([attemptsCsv(attempts, activityLabel)], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `playora-${c.name.replace(/[^\w-]+/g, "_")}-aktiviti.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("CSV dimuat turun ✅");
}

const skeleton = () => `<div class="skel-wrap" aria-hidden="true"><div class="skel h1"></div><div class="kpis">${"<div class=\"skel kpi\"></div>".repeat(4)}</div><div class="skel chart"></div></div><p class="sr-only" role="status">Memuatkan…</p>`;

export function controlsPage(el) {
  const draw = () => {
    el.innerHTML = `<div class="pwrap narrow">
      <div class="phead"><div><h1>Kawalan ibu bapa</h1><p class="pmuted">Tetapan ini disimpan dalam peranti ini.</p></div></div>

      <section class="pcard">
        <div class="pcard-h"><h3>⏱️ Had masa skrin harian</h3><span class="pill">Pilihan</span></div>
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

      <section class="pcard">
        <div class="pcard-h"><h3>🔒 Keselamatan</h3></div>
        <label class="switch"><input type="checkbox" data-gate-on ${gateEnabled() ? "checked" : ""}><span><b>Pintu ibu bapa</b><small>Soalan dewasa sebelum Mod Ibu Bapa, laporan, tetapan & profil anak</small></span></label>
        <button class="btn sm ghost" data-lock>🔐 Kunci Mod Ibu Bapa sekarang</button>
        <p class="pmuted small" style="margin-top:10px">Mod Anak tiada pautan luar, iklan atau pembelian. Kedai Pipi hanya menggunakan bintang yang diperoleh semasa belajar.</p>
      </section>

      <section class="pcard">
        <div class="pcard-h"><h3>🎧 Pilihan pembelajaran</h3></div>
        <label class="switch"><input type="checkbox" data-sound ${isSoundOn() ? "checked" : ""}><span><b>Kesan bunyi</b><small>Bunyi betul/salah & sambutan</small></span></label>
        <label class="switch"><input type="checkbox" data-speak ${autoSpeakOn() ? "checked" : ""}><span><b>Baca soalan secara automatik</b><small>Sesuai untuk anak yang belum lancar membaca</small></span></label>
        <p class="pmuted small">Umur, Darjah dan avatar setiap anak diurus dalam <a href="#/anak">Profil Anak</a>. Sasaran aktiviti mingguan ditetapkan dalam <a href="#/laporan">Laporan</a>.</p>
      </section>

      <section class="pcard">
        <div class="pcard-h"><h3>🔔 Pemberitahuan</h3></div>
        <p class="pmuted small">Playora belum menghantar emel atau pemberitahuan. Semak Ringkasan atau Laporan untuk perkembangan terkini.</p>
      </section>
    </div>`;
    el.querySelectorAll("[data-limit]").forEach((s) => (s.onchange = () => {
      setLimit(s.dataset.limit, Number(s.value));
      toast(Number(s.value) ? `Had harian: ${s.value} minit ✅` : "Had harian dimatikan");
      draw();
    }));
    el.querySelector("[data-gate-on]").onchange = (e) => { setGateEnabled(e.target.checked); toast(e.target.checked ? "Pintu ibu bapa dihidupkan 🔒" : "Pintu ibu bapa dimatikan"); };
    el.querySelector("[data-lock]").onclick = () => { closeGate(); toast("Mod Ibu Bapa dikunci 🔐"); location.hash = "/app"; };
    el.querySelector("[data-sound]").onchange = (e) => setSound(e.target.checked);
    el.querySelector("[data-speak]").onchange = (e) => setAutoSpeak(e.target.checked);
  };
  draw();
}
