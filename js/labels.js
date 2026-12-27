// Human-readable names for activity ids ("game:bijak-sifir:3", "sek:mat-t3:pecahan-setara-bos", …),
// shared by the parent report, dashboard and exports.
import { SECTIONS } from "./sections.js";
import { parseActivity, subjectById, topicById, STAGES, REVIEW_ID, DAILY_FAMILY } from "./school/curriculum.js";

export function schoolLabel(id) {
  if (id === REVIEW_ID) return "Ulang Kaji / Latihan Pintar";
  if (id.startsWith(DAILY_FAMILY + ":")) return `Cabaran Harian (${id.split(":")[2]})`;
  const p = parseActivity(id) || parseActivity(`${id}-latihan`);
  if (!p) return null;
  const s = subjectById(p.subject), t = topicById(p.subject, p.year, p.topic);
  if (!t) return null;
  const stage = parseActivity(id) ? ` — ${STAGES.find((x) => x.id === p.stage).title}` : "";
  return `${s.short} T${p.year}: ${t.title}${stage}`;
}
export function familyLabel(fam) {
  if (fam.startsWith("sek:")) return schoolLabel(fam) || fam;
  const [cat, id] = fam.split(":");
  const sec = SECTIONS.find((s) => s.key === (cat === "game" ? "games" : cat));
  return sec?.list.find((x) => x.id === id)?.title || fam;
}
export function activityLabel(id) {
  if (id.startsWith("sek:")) return schoolLabel(id) || id;
  const [cat0, a, b] = id.split(":");
  if (cat0 === "rutin") return `Rutin ${b === "pagi" ? "pagi" : "malam"} (${a})`;
  const cat = cat0 === "game" ? "games" : cat0;
  const sec = SECTIONS.find((s) => s.key === cat);
  const item = sec?.list.find((x) => x.id === a);
  if (!item) return id;
  if (cat === "games" && item.levels?.[b]) return `${item.title} — ${item.levels[b].name}`;
  if (cat === "peta" && item.stations?.[b]) return `${item.title} — ${item.stations[b].name}`;
  if (cat === "pensel" && b != null) return `${item.title} — ${b}`;
  return item.title;
}


/** Which part of the app an attempt belongs to (for charts and filters). */
export const CATEGORY_LABEL = { sekolah: "Sekolah", games: "Games", peta: "Peta Kartun", buku: "Buku Cerita", pensel: "Pensel Warna", rutin: "Rutin" };
