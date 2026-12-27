// Builds the promotional poster from the app's real catalogue numbers.
//   node scripts/poster.mjs            → marketing/poster.html (+ marketing/poster-playora.png if Playwright is available)
// The poster never shows a figure the app does not have: counts come from landingStats().
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import "./node-env.mjs";

globalThis.window ||= globalThis;
globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} };
const { landingStats } = await import("../js/pages/landing.js");
const { mascot } = await import("../js/mascot.js");
const { buddy } = await import("../js/art.js");
const { GAMES } = await import("../js/data/games.js");
const S = landingStats();
const pick = ["balon-pantas", "labirin-pipi", "ikut-rentak", "sudoku-mini", "kira-bersama", "corak-bijak"].map((id) => GAMES.find((g) => g.id === id));

const html = `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>Playora — poster</title>
<link href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+2:wght@600;700;800&family=Chewy&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;font-family:Andika,system-ui,sans-serif;color:#2d2238}
.p{position:relative;width:1080px;height:1350px;padding:50px 60px;color:#0b2a4a;
 background:radial-gradient(circle at 88% 9%,#fff7c2 0 70px,rgba(255,247,194,.5) 71px 105px,transparent 106px),radial-gradient(120px 40px at 60% 6%,#ffffffe0 98%,transparent),linear-gradient(180deg,#7dd3fc 0%,#bae6fd 40%,#e0f2fe 58%,#38bdf8 58.2%,#0ea5e9 100%)}
.top{display:flex;align-items:center;gap:16px}
.logo{width:84px;height:84px;border-radius:26px;background:linear-gradient(135deg,#ffd1e8,#ffe7a3);display:grid;place-items:center;font-size:52px}
.brand{font-family:Chewy,cursive;font-size:70px;letter-spacing:1px;color:#0369a1;text-shadow:0 4px 0 #fff}
.pill{margin-left:auto;background:rgba(255,255,255,.75);border:2px solid #fff;color:#075985;border-radius:999px;padding:10px 22px;font-weight:700;font-size:24px}
h1{font-family:'Baloo 2';font-weight:800;font-size:80px;line-height:.98;margin:26px 0 12px;letter-spacing:-1.5px;text-shadow:0 4px 0 rgba(255,255,255,.8)}
h1 .y{color:#f97316}
.lead{font-size:30px;font-weight:700;max-width:640px;line-height:1.3;opacity:.96}
.mz{position:absolute;right:46px;top:190px;filter:drop-shadow(0 18px 24px rgba(0,0,0,.3))}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;background:#fff;color:#2d2238;border-radius:34px;padding:26px 18px;margin-top:30px;text-align:center;box-shadow:0 24px 40px -20px rgba(0,0,0,.45)}
.stats b{display:block;font-family:'Baloo 2';font-size:66px;line-height:1;color:#0369a1}
.stats span{font-weight:700;font-size:21px;color:#6b5a78}
.cols{display:grid;grid-template-columns:1.05fr 1fr;gap:22px;margin-top:24px}
.box{background:rgba(255,255,255,.9);color:#0b2a4a;border:2px solid #fff;border-radius:30px;padding:22px 26px}
.box h3{font-family:'Baloo 2';font-size:32px;margin-bottom:8px}
.box li{list-style:none;font-size:22px;font-weight:700;padding:5px 0 5px 38px;position:relative}
.box li:before{content:"✔";position:absolute;left:0;top:7px;width:28px;height:28px;border-radius:50%;background:#2fbf71;font-size:16px;display:grid;place-items:center}
.games{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.g{background:#fff;color:#2d2238;border-radius:22px;padding:12px 6px;text-align:center;border-bottom:6px solid rgba(0,0,0,.12)}
.g span{font-size:46px;display:block;line-height:1.1}
.g b{font-family:'Baloo 2';font-size:19px;line-height:1.05;display:block}
.cta{position:absolute;left:60px;right:60px;bottom:52px;display:flex;align-items:center;gap:22px;background:#fff;color:#2d2238;border-radius:34px;padding:22px 26px;box-shadow:0 24px 40px -20px rgba(0,0,0,.45)}
.btn{background:#ffd23f;border-radius:22px;padding:18px 26px;font-family:'Baloo 2';font-weight:800;font-size:34px;box-shadow:0 6px 0 #d9a400;white-space:nowrap}
.cta p{font-size:23px;font-weight:700;line-height:1.3}
.cta small{display:block;color:#6b5a78;font-size:19px}
.f{position:absolute;font-size:60px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.25))}
</style></head><body><div class="p">
<div class="top"><div class="logo">🐼</div><div class="brand">Playora</div><div class="pill">🇲🇾 BM & English</div></div>
<h1>Belajar sambil<br>bermain, dari<br><span class="y">Prasekolah</span> hingga<br><span class="y">Tahun 6</span>!</h1>
<p class="lead">Bila anak salah, Playora terangkan sebabnya, langkah demi langkah.</p>
<div class="mz"><svg viewBox="0 0 400 130" width="420" style="position:absolute;left:-60px;top:190px"><ellipse cx="200" cy="80" rx="195" ry="48" fill="#fde8b8" stroke="#e9c98f" stroke-width="4"/><ellipse cx="200" cy="70" rx="160" ry="32" fill="#86efac"/></svg><div style="position:relative">${mascot("cheer", 260, "", { outfit: null })}</div><div style="position:absolute;left:-70px;top:170px">${buddy("girl", 130)}</div><div style="position:absolute;right:-50px;top:180px">${buddy("boy", 120)}</div></div>
<span class="f" style="right:360px;top:170px">☁️</span><span class="f" style="right:30px;top:120px">⭐</span>
<div class="stats"><div><b>${S.chapters}</b><span>bab ikut topik KSSR</span></div><div><b>${S.subjects}</b><span>subjek: Mat · BM · English · Sains</span></div><div><b>${S.games}</b><span>games · ${S.levels} tahap</span></div><div><b>∞</b><span>soalan baharu setiap kali</span></div></div>
<div class="cols">
 <div class="box"><h3>Kenapa ibu bapa suka 💖</h3><ul>
  <li>Terangkan bila jawapan salah</li><li>Latihan Pintar ikut data anak</li><li>Peta pulau, laluan tahap & lencana</li><li>Laporan & profil pembelajaran</li><li>Bersuara · Tiada iklan</li></ul></div>
 <div class="box"><h3>Games pilihan 🎮</h3><div class="games">${pick.map((g) => `<div class="g"><span>${g.emoji}</span><b>${g.title}</b></div>`).join("")}</div></div>
</div>
<div class="cta"><div class="btn">▶️ Cuba Percuma</div><p>Tiada daftar · Tiada kad kredit<small>adib2024.github.io/kidedu · telefon, tablet & PC</small></p></div>
</div></body></html>`;

mkdirSync(new URL("../marketing/", import.meta.url), { recursive: true });
const out = new URL("../marketing/poster.html", import.meta.url);
writeFileSync(out, html);
console.log(`wrote marketing/poster.html (${S.chapters} bab, ${S.games} games, ${S.levels} tahap)`);

try {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto(pathToFileURL(out.pathname).href, { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: new URL("../marketing/poster-playora.png", import.meta.url).pathname });
  await b.close();
  console.log("wrote marketing/poster-playora.png (1080×1350)");
} catch (e) {
  console.log(`PNG skipped (${e.message.split("\n")[0]}) — open marketing/poster.html and screenshot it at 1080×1350.`);
}
