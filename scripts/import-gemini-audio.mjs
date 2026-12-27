// Cut a Gemini recording of one batch (docs/audio-gemini/batches/<id>.txt) into clips the app plays.
//
//   node scripts/import-gemini-audio.mjs audio-src/gemini/03-dengar-ms.wav [more files…]
//
// The file name gives the batch id. The recording is split at its pauses (silence ≥ ~0.7 s); the number of
// pieces must equal the number of lines in the batch, otherwise nothing is written for that file and the
// reason is printed (re-record it, or check that no line was skipped). Each piece becomes audio/<key>.mp3
// (mono, 64 kbps) and audio/index.json lists every clip present. Needs ffmpeg.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const AUDIO = process.env.AUDIO_OUT || join(ROOT, "audio");
const manifest = JSON.parse(readFileSync(join(ROOT, "docs/audio-gemini/manifest.json"), "utf8"));

/** Speech segments [start, end] (seconds) between silences of at least `minSilence` seconds. */
export function speechSegments(silences, duration, minSpeech = 0.15) {
  const segs = [];
  let at = 0;
  for (const [s, e] of silences) { if (s - at >= minSpeech) segs.push([at, s]); at = e; }
  if (duration - at >= minSpeech) segs.push([at, duration]);
  return segs;
}
/** Parse ffmpeg silencedetect output. */
export function parseSilences(log) {
  const out = [];
  let start = null;
  for (const m of log.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
    if (m[1] === "start") start = Math.max(0, Number(m[2]));
    else if (start != null) { out.push([start, Number(m[2])]); start = null; }
  }
  return out;
}

function probe(file) {
  return Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }).trim());
}
export async function importFile(file) {
  const id = basename(file).replace(/\.[^.]+$/, "");
  const batch = manifest.batches.find((b) => b.id === id);
  if (!batch) return { file, ok: false, why: `tiada kumpulan "${id}" dalam manifest (nama fail mesti sama seperti dalam fail .txt)` };
  const dur = probe(file);
  const want = batch.keys.length;
  let segs = null, tried = [];
  for (const noise of [-40, -35, -45, -30]) {
    for (const d of [1.2, 1.0, 0.8, 0.7, 0.6, 1.5]) {
      const log = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `silencedetect=noise=${noise}dB:d=${d}`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
      const s = speechSegments(parseSilences(log), dur);
      tried.push(s.length);
      if (s.length === want) { segs = s; break; }
    }
    if (segs) break;
  }
  if (!segs) return { file, ok: false, why: `jumpa ${[...new Set(tried)].join("/")} bahagian, perlu ${want} (ada baris tertinggal, tersambung atau jeda terlalu pendek)` };
  mkdirSync(AUDIO, { recursive: true });
  segs.forEach(([a, b], i) => {
    const from = Math.max(0, a - 0.08), to = Math.min(dur, b + 0.12);
    spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", from.toFixed(3), "-to", to.toFixed(3), "-i", file,
      "-ac", "1", "-ar", "24000", "-b:a", "64k", join(AUDIO, `${batch.keys[i]}.mp3`)]);
  });
  return { file, ok: true, n: segs.length };
}

export function writeIndex() {
  const clips = readdirSync(AUDIO).filter((f) => /^[0-9a-f]{16}\.mp3$/.test(f)).map((f) => f.slice(0, -4)).sort();
  writeFileSync(join(AUDIO, "index.json"), JSON.stringify({ version: 1, clips }) + "\n");
  return clips.length;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = process.argv.slice(2);
  if (!files.length) { console.log("Guna: node scripts/import-gemini-audio.mjs audio-src/gemini/<kumpulan>.wav …"); process.exit(1); }
  let bad = 0;
  for (const f of files) {
    if (!existsSync(f)) { console.log(`✗ ${f}: fail tiada`); bad++; continue; }
    const r = await importFile(f);
    if (r.ok) console.log(`✓ ${basename(f)}: ${r.n} klip`); else { console.log(`✗ ${basename(f)}: ${r.why}`); bad++; }
  }
  console.log(`audio/index.json: ${writeIndex()} klip`);
  process.exit(bad ? 1 : 0);
}
