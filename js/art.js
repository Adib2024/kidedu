// Hand-drawn SVG illustrations for Kids Mode: the island map (main navigation hero) and the
// child "buddy" who explores with Pipi. Inline SVG: same look on every device, works offline, no downloads.
import { esc } from "./util.js";

const INK = "#1e3a5f";

/* ------------------------------------------------------------------ buddy (kid character) */
const SKIN = ["#f6c9a0", "#e5a77a", "#c68456"];
/** kind: "boy" | "girl" | "hijab". A friendly explorer kid, waving. */
export function buddy(kind = "boy", size = 120, skinTone = 0) {
  const skin = SKIN[skinTone % SKIN.length];
  const hair = {
    boy: `<path d="M34 46q2-26 26-26t26 26q-8-10-26-10t-26 10z" fill="#3b2314"/><path d="M48 24q8-8 18-2" stroke="#3b2314" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    girl: `<path d="M30 60q-4-40 30-40t30 40q-6-18-30-20t-30 20z" fill="#2b1a10"/><circle cx="30" cy="40" r="9" fill="#2b1a10"/><circle cx="90" cy="40" r="9" fill="#2b1a10"/><circle cx="30" cy="40" r="4" fill="#f472b6"/><circle cx="90" cy="40" r="4" fill="#f472b6"/>`,
    hijab: `<path d="M26 66q-6-50 34-50t34 50q0 14-10 22h-48q-10-8-10-22z" fill="#38bdf8"/><path d="M36 60q2-26 24-26t24 26" fill="#7dd3fc"/>`,
  }[kind] || "";
  const shirt = kind === "boy" ? "#f97316" : kind === "girl" ? "#a855f7" : "#22c55e";
  return `<svg class="buddy" width="${size}" height="${size * 1.25}" viewBox="0 0 120 150" role="img" aria-label="Kawan pengembara">
    <ellipse cx="60" cy="146" rx="30" ry="4" fill="rgba(30,58,95,.15)"/>
    <rect x="44" y="118" width="12" height="24" rx="5" fill="#1e40af"/><rect x="64" y="118" width="12" height="24" rx="5" fill="#1e40af"/>
    <path d="M36 92q0-12 24-12t24 12v32h-48z" fill="${shirt}"/>
    <path d="M84 96q14-6 20-22" stroke="${shirt}" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="104" cy="72" r="7" fill="${skin}"/>
    <path d="M36 96q-8 10-6 24" stroke="${shirt}" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="30" cy="122" r="6.5" fill="${skin}"/>
    <rect x="40" y="96" width="40" height="22" rx="4" fill="#fde68a" stroke="${INK}" stroke-width="2" transform="rotate(-6 60 107)"/>
    <path d="M60 96v22" stroke="${INK}" stroke-width="2" transform="rotate(-6 60 107)"/>
    ${kind === "hijab" ? hair : ""}
    <circle cx="60" cy="58" r="26" fill="${skin}"/>
    ${kind === "hijab" ? `<path d="M34 58q0-28 26-28t26 28q-4-14-26-16t-26 16z" fill="#38bdf8"/>` : hair}
    <circle cx="50" cy="60" r="4" fill="${INK}"/><circle cx="70" cy="60" r="4" fill="${INK}"/>
    <circle cx="51.4" cy="58.6" r="1.4" fill="#fff"/><circle cx="71.4" cy="58.6" r="1.4" fill="#fff"/>
    <circle cx="43" cy="69" r="4.5" fill="#fb7185" opacity=".45"/><circle cx="77" cy="69" r="4.5" fill="#fb7185" opacity=".45"/>
    <path d="M52 72q8 8 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}
/** Pick a buddy from the child's avatar (human avatars), otherwise alternate by profile id. */
export function buddyFor(child) {
  const a = child?.avatar || "";
  if (a === "🧕") return "hijab";
  if (["👧", "👸"].includes(a)) return "girl";
  if (["👦", "🤴", "🦸"].includes(a)) return "boy";
  const h = [...String(child?.id || "x")].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return ["boy", "girl", "hijab"][h % 3];
}

/* ------------------------------------------------------------------ islands */
// Each island: a sandy base, a coloured top and its own landmark, drawn around (0,0) then translated.
const LANDMARK = {
  nombor: `<g><rect x="-34" y="-58" width="26" height="26" rx="5" fill="#38bdf8" stroke="${INK}" stroke-width="2.5"/><text x="-21" y="-39" class="glyph">1</text>
    <rect x="-8" y="-72" width="26" height="26" rx="5" fill="#f97316" stroke="${INK}" stroke-width="2.5"/><text x="5" y="-53" class="glyph">2</text>
    <rect x="18" y="-56" width="26" height="26" rx="5" fill="#a3e635" stroke="${INK}" stroke-width="2.5"/><text x="31" y="-37" class="glyph">3</text>
    <text x="-46" y="-74" class="glyph sm">+</text><text x="42" y="-74" class="glyph sm">×</text></g>`,
  kata: `<g><path d="M-6 -30v-34" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
    <circle cx="-6" cy="-76" r="26" fill="#22c55e" stroke="${INK}" stroke-width="2.5"/><circle cx="-26" cy="-62" r="15" fill="#16a34a"/><circle cx="14" cy="-62" r="15" fill="#16a34a"/>
    <text x="-16" y="-72" class="glyph sm">A</text><text x="4" y="-82" class="glyph sm">b</text><text x="-2" y="-58" class="glyph sm">c</text>
    <rect x="16" y="-46" width="30" height="18" rx="3" fill="#fde047" stroke="${INK}" stroke-width="2"/><text x="31" y="-33" class="glyph xs">ABC</text></g>`,
  cerita: `<g><path d="M-40 -32l6-34h68l6 34z" fill="#fb7185" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-30" y="-74" width="16" height="44" fill="#fda4af" stroke="${INK}" stroke-width="2"/><rect x="14" y="-74" width="16" height="44" fill="#fda4af" stroke="${INK}" stroke-width="2"/>
    <path d="M-34 -74l12-16 12 16zM10 -74l12-16 12 16z" fill="#7c3aed" stroke="${INK}" stroke-width="2"/>
    <path d="M-14 -46q14-10 28 0v16h-28z" fill="#fef3c7" stroke="${INK}" stroke-width="2"/><path d="M0 -50v20" stroke="${INK}" stroke-width="2"/>
    <path d="M22 -90v-12l12 5-12 5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/></g>`,
  kuiz: `<g><ellipse cx="0" cy="-36" rx="46" ry="14" fill="#fcd34d" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-46 -36v-20q46 -18 92 0v20" fill="#f59e0b" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-34 -50v12M-17 -54v14M0 -55v14M17 -54v14M34 -50v12" stroke="${INK}" stroke-width="2"/>
    <circle cx="0" cy="-84" r="16" fill="#fff" stroke="${INK}" stroke-width="2.5"/><text x="0" y="-77" class="glyph">?</text>
    <path d="M-30 -66l6-10 6 10zM24 -66l6-10 6 10z" fill="#ef4444"/></g>`,
  main: `<g><path d="M-20 -40q-4 -30 10 -46" stroke="${INK}" stroke-width="1.5" fill="none"/><path d="M14 -40q8 -26 -2 -50" stroke="${INK}" stroke-width="1.5" fill="none"/>
    <ellipse cx="-10" cy="-92" rx="14" ry="17" fill="#f43f5e" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-100" rx="14" ry="17" fill="#38bdf8" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="32" cy="-86" rx="12" ry="15" fill="#facc15" stroke="${INK}" stroke-width="2"/><path d="M32 -71q-6 14-14 30" stroke="${INK}" stroke-width="1.5" fill="none"/>
    <rect x="-38" y="-52" width="58" height="26" rx="13" fill="#6366f1" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-26 -39h10M-21 -44v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="4" cy="-43" r="3.5" fill="#fde047"/><circle cx="11" cy="-36" r="3.5" fill="#f472b6"/></g>`,
  sains: `<g><path d="M-44 -30l26 -50 26 50z" fill="#a8a29e" stroke="${INK}" stroke-width="2.5"/><path d="M-26 -64l8-16 8 16q-8 6-16 0z" fill="#f97316"/>
    <circle cx="-22" cy="-92" r="7" fill="#cbd5e1"/><circle cx="-12" cy="-102" r="9" fill="#e2e8f0"/>
    <path d="M18 -78h16v18l14 28q2 6-4 6h-36q-6 0-4-6l14-28z" fill="#e0f2fe" stroke="${INK}" stroke-width="2.5"/>
    <path d="M10 -44h32l6 12q2 6-4 6h-36q-6 0-4-6z" fill="#22c55e"/><circle cx="22" cy="-38" r="3" fill="#fff"/><circle cx="32" cy="-34" r="2" fill="#fff"/></g>`,
};
const PALM = (x, y, dir) => `<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M0 0q-2-22 6-38" stroke="#92400e" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <path d="M6 -38q-16-4-22 6M6 -38q14-8 22 0M6 -38q-6-14-18-14M6 -38q8-12 20-10" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="4" cy="-34" r="3" fill="#7c2d12"/></g>`;
const TOP = { nombor: "#86efac", kata: "#bbf7d0", cerita: "#fbcfe8", kuiz: "#fde68a", main: "#c7d2fe", sains: "#a7f3d0" };

function island(it, x, y, s, i) {
  const t = TOP[it.key];
  const lw = Math.max(120, 26 + it.label.length * 10.5);
  return `<a class="isle" href="${it.href}" aria-label="${esc(it.label)}: ${esc(it.sub)}" style="--d:${i * -0.7}s">
    <g transform="translate(${x} ${y}) scale(${s})">
      <g class="isle-bob">
        <ellipse cx="0" cy="8" rx="78" ry="16" fill="rgba(255,255,255,.35)"/>
        <path d="M-70 -6q0 26 70 30t70-30z" fill="#d6a76a" stroke="${INK}" stroke-width="2.5"/>
        <path d="M-60 12q20 22 60 22t52-20" fill="#b7814a" opacity=".55"/>
        <ellipse class="isle-base" cx="0" cy="-10" rx="74" ry="24" fill="#fde7b0" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="0" cy="-16" rx="60" ry="17" fill="${t}"/>
        ${i % 2 === 0 ? PALM(-54, -18, i % 4 === 0 ? 1 : -1) : ""}
        ${LANDMARK[it.key]}
      </g>
      <g class="isle-label" transform="translate(0 44)">
        <rect x="${-lw / 2}" y="-15" width="${lw}" height="30" rx="15" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <text x="0" y="6" class="lbl">${esc(it.label)}</text>
      </g>
      ${it.stars != null ? `<g transform="translate(58 -70)"><circle r="17" fill="#facc15" stroke="${INK}" stroke-width="2"/><text y="5" class="star-n">${it.stars > 999 ? "999+" : it.stars}</text></g>` : ""}
    </g></a>`;
}
// Positions: 3×2 on wide screens, 2×3 on phones (separate viewBoxes so labels stay readable).
const WIDE = { w: 900, h: 470, at: [[150, 150], [450, 120], [750, 150], [150, 370], [450, 360], [750, 370]], s: 1.05, boat: [300, 285] };
const TALL = { w: 420, h: 760, at: [[110, 150], [310, 140], [110, 390], [310, 380], [110, 630], [310, 620]], s: 1.02, boat: [210, 280] };

function sea(L, id) {
  const waves = Array.from({ length: Math.round(L.w / 70) }, (_, i) => `<path d="M${i * 70 + 10} ${(i * 97) % L.h} q8-6 16 0t16 0" class="wave" style="--d:${i * -0.4}s"/>`).join("");
  return `<defs><linearGradient id="sea-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs>
    <rect width="${L.w}" height="${L.h}" fill="url(#sea-${id})"/>${waves}
    <g class="cloud" style="--d:0s"><ellipse cx="${L.w * 0.3}" cy="34" rx="34" ry="12" fill="#fff" opacity=".85"/><ellipse cx="${L.w * 0.3 + 26}" cy="28" rx="22" ry="12" fill="#fff" opacity=".85"/></g>
    <g class="cloud" style="--d:-6s"><ellipse cx="${L.w * 0.78}" cy="${L.h * 0.52}" rx="30" ry="10" fill="#fff" opacity=".6"/></g>
    <g class="boat" transform="translate(${L.boat[0]} ${L.boat[1]})"><g class="boat-bob"><path d="M-22 0h44l-8 12h-28z" fill="#f97316" stroke="${INK}" stroke-width="2"/><path d="M0 0v-30l18 24z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-2 -28l-14 24h14z" fill="#fde047" stroke="${INK}" stroke-width="2"/></g></g>
    <path d="M${L.at[0][0]} ${L.at[0][1] + 60} Q ${L.w / 2} ${L.h / 2} ${L.at[5][0]} ${L.at[5][1] + 50}" class="route"/>`;
}

/** The island map. islands: [{ key, label, sub, href, stars }] in the order of LANDMARK keys. */
export function islandMap(islands) {
  const svg = (L, cls, id) => `<svg class="imap ${cls}" viewBox="0 0 ${L.w} ${L.h}" role="group" aria-label="Peta Pulau Playora">${sea(L, id)}${islands.map((it, i) => island(it, L.at[i][0], L.at[i][1], L.s, i)).join("")}</svg>`;
  return `<section class="island-map" aria-labelledby="imap-h">
    <h2 id="imap-h" class="sr-only">Peta Pulau Playora</h2>
    ${svg(WIDE, "wide", "w")}${svg(TALL, "tall", "t")}
  </section>`;
}
export const ISLAND_KEYS = Object.keys(LANDMARK);

/**
 * Pulau Harta Karun (Ganjaran header): a dotted trail from the boat to a treasure chest. The marker sits
 * `pct` (0–100) along the trail — progress to the next sticker; the chest glows when it is close.
 */
export function treasureIsland(pct = 0) {
  const p = Math.max(0, Math.min(100, pct)) / 100;
  // trail: quadratic curve from (70,150) via (200,70) to (330,128)
  const t = p, x = (1 - t) ** 2 * 70 + 2 * (1 - t) * t * 200 + t * t * 330, y = (1 - t) ** 2 * 150 + 2 * (1 - t) * t * 70 + t * t * 128;
  return `<svg class="treasure" viewBox="0 0 400 200" role="img" aria-label="Pulau harta karun: ${Math.round(pct)}% ke pelekat seterusnya">
    <defs><linearGradient id="tsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
    <rect width="400" height="200" fill="url(#tsea)"/>
    <g fill="#fff" opacity=".55"><path d="M20 40q10-6 20 0t20 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M330 30q10-6 20 0t20 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M350 180q10-6 20 0t20 0" stroke="#fff" stroke-width="3" fill="none"/></g>
    <ellipse cx="205" cy="128" rx="175" ry="58" fill="#fde8b8" stroke="#e9c98f" stroke-width="3"/>
    <ellipse cx="205" cy="118" rx="150" ry="42" fill="#86efac"/>
    ${PALM(110, 105, 1)}${PALM(290, 96, -1)}
    <path d="M70 150 Q200 70 330 128" fill="none" stroke="#b45309" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
    <g transform="translate(40 150)"><path d="M-24 0h48l-8 14h-32z" fill="#f97316" stroke="${INK}" stroke-width="2.5"/><path d="M0 0v-30l18 22z" fill="#fff" stroke="${INK}" stroke-width="2"/></g>
    <g class="chest ${p >= 0.8 ? "near" : ""}" transform="translate(330 128)">
      <ellipse cx="0" cy="18" rx="30" ry="6" fill="#000" opacity=".12"/>
      <rect x="-24" y="-8" width="48" height="26" rx="4" fill="#b45309" stroke="${INK}" stroke-width="2.5"/>
      <path d="M-24 -8q24-26 48 0z" fill="#d97706" stroke="${INK}" stroke-width="2.5"/>
      <rect x="-5" y="-4" width="10" height="12" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2"/>
      <text x="0" y="-26" text-anchor="middle" font-size="18">✨</text>
    </g>
    <g class="tmark" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="15" fill="#fff" stroke="${INK}" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="17">⭐</text></g>
  </svg>`;
}
