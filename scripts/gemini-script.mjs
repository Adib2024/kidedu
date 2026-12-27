// Narration script for recording Ilmora's voice with Gemini (Google AI Studio → "Generate speech").
// Writes docs/audio-gemini/: one text file per batch (style instructions + the lines to paste) and
// manifest.json (which clip key each line becomes). Record a batch as ONE audio file with a pause
// between lines; scripts/import-gemini-audio.mjs cuts it at the pauses into audio/<key>.mp3.
//
//   node scripts/gemini-script.mjs            # (re)write the batches for clips that do not exist yet
//
// Only what children actually hear without tapping is included: Pipi's praise, level-up lines,
// listening questions ("dengar") and the storybooks. Question prompts are read only when the 🔊 button
// is tapped, so they keep the device voice (6 000+ generated sentences — too many to record by hand).
import { mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { collectTexts } from "./tts-texts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs/audio-gemini");
const MAX_LINES = 25, MAX_CHARS = 1100;

export const STYLE = {
  ms: `Baca dalam Bahasa Melayu Malaysia dengan sebutan baku Malaysia (bukan loghat Indonesia).
Suara: cikgu tadika wanita yang mesra, ceria dan tenang — seperti bercerita kepada kanak-kanak 4 hingga 12 tahun.
Kelajuan sederhana perlahan, setiap suku kata jelas. Senyum dalam suara, tetapi jangan terlalu teruja atau dibuat-buat.
Baca setiap baris TEPAT seperti ditulis: jangan tambah, buang atau tukar perkataan, dan jangan sebut nombor baris.
Selepas setiap baris, berhenti senyap selama 2 saat sebelum baris seterusnya.`,
  en: `Read in clear, friendly English with a neutral international accent (easy for Malaysian children to follow).
Voice: a warm, cheerful kindergarten teacher talking to children aged 4 to 12.
Speak slightly slowly and pronounce every word clearly. Smile in the voice, but do not over-act.
Read every line EXACTLY as written: do not add, drop or change words, and do not read line numbers.
After each line, stay silent for 2 seconds before the next line.`,
};
export const VOICE = "Leda";

const GROUPS = [
  ["teras", "Pipi & pujian", (s) => /^(Keputusan|Naik tahap)/.test(s)],
  ["dengar", "Soalan dengar", (s) => /\(dengar\)/.test(s)],
  ["buku", "Buku cerita", (s) => /^Buku/.test(s)],
];

export function makeBatches(texts, have = new Set()) {
  const batches = [];
  for (const [id, title, test] of GROUPS) {
    for (const lang of ["ms", "en"]) {
      const lines = texts.filter((t) => test(t.source) && t.lang === lang && !have.has(t.key));
      let cur = null;
      for (const t of lines) {
        if (!cur || cur.lines.length >= MAX_LINES || cur.chars + t.text.length > MAX_CHARS) {
          cur = { group: id, title, lang, lines: [], chars: 0 };
          batches.push(cur);
        }
        cur.lines.push({ key: t.key, text: t.text });
        cur.chars += t.text.length;
      }
    }
  }
  batches.forEach((b, i) => (b.id = `${String(i + 1).padStart(2, "0")}-${b.group}-${b.lang}`));
  return batches;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { texts } = collectTexts();
  const audioDir = join(ROOT, "audio");
  const have = new Set(existsSync(audioDir) ? readdirSync(audioDir).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)) : []);
  const batches = makeBatches(texts, have);
  rmSync(join(OUT, "batches"), { recursive: true, force: true });
  mkdirSync(join(OUT, "batches"), { recursive: true });
  for (const b of batches) {
    writeFileSync(join(OUT, "batches", `${b.id}.txt`),
`ILMORA · Kumpulan ${b.id} · ${b.title} · ${b.lines.length} baris · suara ${VOICE}
Simpan audio sebagai: ${b.id}.wav

===== 1. ARAHAN GAYA (tampal dalam kotak "Style instructions") =====
${STYLE[b.lang]}

===== 2. SKRIP (tampal dalam kotak teks utama) =====
${b.lines.map((l) => l.text).join("\n\n")}
`);
  }
  writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ voice: VOICE, batches: batches.map(({ id, lang, title, lines }) => ({ id, lang, title, keys: lines.map((l) => l.key), texts: lines.map((l) => l.text) })) }, null, 1) + "\n");
  const n = batches.reduce((s, b) => s + b.lines.length, 0);
  console.log(`wrote ${batches.length} batches (${n} lines) to docs/audio-gemini/batches/`);
}
