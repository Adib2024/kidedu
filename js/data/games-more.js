// More Games Online: preschool quizzes, logic puzzles and the interactive (non-quiz) games
// whose engines live in js/arcade.js. Each entry has the same shape as the GAMES in games.js.
import { pick, rnd, sample } from "../util.js";
import { ABC, NOMBOR_BM, FRUITS, ANIMALS } from "./lexicon.js";
import { SHAPES, shapeSvg, emojiGroup } from "./visuals.js";
import {
  Q, make, blend, genCount, genAdd, genSub, genTimes, genDivide, genMixed100, genFirstSyl, genSyllable, genPicWord, genWordPic,
} from "./questions.js";

const N = 10;
const lv = (name, gen) => ({ name, gen: () => make(N, gen) });
const FILLS = ["#ff8cc6", "#7ccf2e", "#3db6ff", "#ffd23f", "#a78bfa", "#ff8a1f"];

// ---------- Kira Bersama (preschool counting) ----------
const moreLess = () => {
  const e = pick(["🍎", "⭐", "🐤", "🎈", "🍬", "🐟"]);
  let a = rnd(1, 9), b = rnd(1, 9);
  if (a === b) b = a < 9 ? a + 1 : a - 1;
  const more = Math.random() < 0.5;
  const ans = more ? Math.max(a, b) : Math.min(a, b);
  return Q(`Kumpulan mana <b>${more ? "LEBIH BANYAK" : "LEBIH SEDIKIT"}</b>?`, "", ans, [a, b].filter((x) => x !== ans),
    { n: 2, label: (k) => `<span style="font-size:1.3rem">${emojiGroup(e, k)}</span>`, say: `Kumpulan mana lebih ${more ? "banyak" : "sedikit"}?`,
      explain: `${Math.max(a, b)} lebih banyak daripada ${Math.min(a, b)}.` });
};
const numWord = blend(
  [5, () => { const n = rnd(1, 10); return Q(`Nombor mana ialah <b>${NOMBOR_BM[n]}</b>?`, "", n, [n - 1, n + 1, n + 2, n - 2].filter((x) => x >= 0 && x <= 10), { say: `Nombor mana ialah ${NOMBOR_BM[n]}?`, explain: `${NOMBOR_BM[n]} = ${n}` }); }],
  [5, () => { const n = rnd(1, 10); return Q(`Bagaimana sebut nombor <b>${n}</b>?`, emojiGroup("🔵", n), NOMBOR_BM[n], NOMBOR_BM.slice(1), { say: `Bagaimana sebut nombor ${n}?`, explain: `${n} disebut "${NOMBOR_BM[n]}".` }); }],
);

// ---------- Bentuk & Saiz ----------
const shapeName = () => { const s = pick(SHAPES); return Q("Apakah nama bentuk ini?", shapeSvg(s.id, pick(FILLS)), s.ms, SHAPES.map((x) => x.ms)); };
const shapeFind = () => {
  const s = pick(SHAPES);
  return Q(`Cari bentuk <b>${s.ms}</b>!`, "", s.id, SHAPES.map((x) => x.id), { label: (id) => shapeSvg(id, pick(FILLS), 64), say: `Cari bentuk ${s.ms}` });
};
const POLY = SHAPES.filter((s) => s.sides >= 3 && s.sides <= 6);
const shapeSides = () => { const s = pick(POLY); return Q(`Berapa sisi ada pada ${s.ms}?`, shapeSvg(s.id, pick(FILLS)), s.sides, [3, 4, 5, 6, 0].filter((x) => x !== s.sides), { explain: `${s.ms} ada ${s.sides} sisi lurus.` }); };
const shapeEn = () => { const s = pick(SHAPES); return Q("What shape is this?", shapeSvg(s.id, pick(FILLS)), s.en, SHAPES.map((x) => x.en), { lang: "en", explain: `${s.ms} = ${s.en}` }); };
const SIZES = [1.2, 1.9, 2.7, 3.6];
const sizeQ = () => {
  const e = pick(["🐘", "🍎", "🚗", "⭐", "🐻", "🎈", "🌳", "🐟", "🐢", "🍩"]);
  const big = Math.random() < 0.5;
  const sizes = sample(SIZES, 3).map((x) => `${x}|${e}`);
  const ans = sizes.reduce((m, x) => ((parseFloat(x) > parseFloat(m)) === big ? x : m));
  return Q(`Mana yang paling <b>${big ? "BESAR" : "KECIL"}</b>?`, "", ans, sizes.filter((x) => x !== ans),
    { n: 3, label: (v) => `<span style="font-size:${parseFloat(v)}rem;line-height:1">${e}</span>`, say: `Mana yang paling ${big ? "besar" : "kecil"}?` });
};
const AROUND = [
  ["🍕", "Segi Tiga"], ["⛺", "Segi Tiga"], ["🔺", "Segi Tiga"], ["⚽", "Bulatan"], ["🍩", "Bulatan"], ["⏰", "Bulatan"], ["🪙", "Bulatan"],
  ["🚪", "Segi Empat Tepat"], ["📱", "Segi Empat Tepat"], ["📺", "Segi Empat Tepat"], ["🖼️", "Segi Empat Sama"], ["🧇", "Segi Empat Sama"],
  ["🥚", "Bujur"], ["🏉", "Bujur"], ["💖", "Hati"], ["⭐", "Bintang"], ["🪁", "Rombus"],
];
const around = () => { const [e, s] = pick(AROUND); return Q("Objek ini berbentuk…", e, s, SHAPES.map((x) => x.ms), { explain: `${e} berbentuk ${s.toLowerCase()}.` }); };

// ---------- Huruf & Bunyi ----------
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const caseMatch = blend(
  [5, () => { const L = pick(LETTERS); return Q(`Huruf kecil untuk <b>${L}</b>?`, "", L.toLowerCase(), LETTERS.map((x) => x.toLowerCase()), { optCls: "big-emoji", say: `Huruf kecil untuk ${L}` }); }],
  [5, () => { const L = pick(LETTERS); return Q(`Huruf besar untuk <b>${L.toLowerCase()}</b>?`, "", L, LETTERS, { optCls: "big-emoji", say: `Huruf besar untuk ${L.toLowerCase()}` }); }],
);
const ABC_MS = ABC.filter((r) => !["Q", "V", "X"].includes(r[0]));
const ABC_EN = ABC.filter((r) => r[0] !== "X");
const firstMs = () => { const r = pick(ABC_MS); return Q(`<b>${r[3]}</b> bermula dengan huruf…`, r[4], r[0], LETTERS, { optCls: "big-emoji", say: `${r[3]} bermula dengan huruf apa?`, explain: `${r[3]} → ${r[0]}` }); };
const firstEn = () => { const r = pick(ABC_EN); return Q(`<b>${r[1]}</b> starts with the letter…`, r[2], r[0], LETTERS, { lang: "en", optCls: "big-emoji", say: `${r[1]} starts with which letter?`, explain: `${r[1]} → ${r[0]}` }); };
const nextLetter = () => {
  const i = rnd(0, 24), after = Math.random() < 0.6 || i === 0;
  const ans = after ? LETTERS[i + 1] : LETTERS[i - 1];
  return Q(after ? `Huruf <b>selepas</b> ${LETTERS[i]}?` : `Huruf <b>sebelum</b> ${LETTERS[i]}?`, `<span style="font-size:.55em">${LETTERS.slice(Math.max(0, i - 2), i).join(" ")} <b>${LETTERS[i]}</b> …</span>`,
    ans, LETTERS.filter((x) => x !== ans).slice(Math.max(0, i - 3), i + 4), { optCls: "big-emoji", explain: `Susunan abjad: ${LETTERS.slice(Math.max(0, i - 1), i + 2).join(", ")}` });
};

// ---------- Dunia Haiwan ----------
const SOUNDS = [["🐮", "Lembu", "Moo"], ["🐱", "Kucing", "Meow"], ["🐶", "Anjing", "Gong-gong"], ["🐔", "Ayam", "Kukuruyuk"], ["🦆", "Itik", "Kuek-kuek"],
  ["🐐", "Kambing", "Mbek"], ["🦁", "Singa", "Aummm"], ["🦉", "Burung Hantu", "Hu-hu"], ["🐝", "Lebah", "Bzzz"], ["🐍", "Ular", "Sssss"], ["🐸", "Katak", "Kuak-kuak"]];
const sound = blend(
  [6, () => { const [e, n, s] = pick(SOUNDS); return Q(`Apakah bunyi ${n}?`, e, s, SOUNDS.map((x) => x[2]), { explain: `${n} berbunyi "${s}".` }); }],
  [4, () => { const [e, n, s] = pick(SOUNDS); return Q(`Haiwan mana berbunyi <b>"${s}"</b>?`, "", e, SOUNDS.map((x) => x[0]), { optCls: "big-emoji", say: `Haiwan mana berbunyi ${s}?`, explain: `${n} berbunyi "${s}".` }); }],
);
const HOME_OF = [["🐟", "Ikan", "Air 🌊"], ["🐳", "Ikan Paus", "Air 🌊"], ["🐙", "Sotong Kurita", "Air 🌊"], ["🦀", "Ketam", "Air 🌊"],
  ["🐦", "Burung", "Udara ☁️"], ["🦅", "Helang", "Udara ☁️"], ["🦋", "Rama-rama", "Udara ☁️"],
  ["🐘", "Gajah", "Darat 🌳"], ["🐯", "Harimau", "Darat 🌳"], ["🐰", "Arnab", "Darat 🌳"], ["🐄", "Lembu", "Darat 🌳"], ["🦒", "Zirafah", "Darat 🌳"]];
const habitat = () => { const [e, n, h] = pick(HOME_OF); return Q(`Di mana ${n} hidup atau bergerak?`, e, h, ["Air 🌊", "Udara ☁️", "Darat 🌳"].filter((x) => x !== h), { n: 3, explain: `${n} → ${h}` }); };
const FOOD_OF = [["🐰", "Arnab", "🥕 Lobak merah"], ["🐒", "Monyet", "🍌 Pisang"], ["🐄", "Lembu", "🌿 Rumput"], ["🐱", "Kucing", "🐟 Ikan"], ["🐼", "Panda", "🎋 Buluh"],
  ["🐝", "Lebah", "🌸 Nektar bunga"], ["🐔", "Ayam", "🌾 Bijirin"], ["🐿️", "Tupai", "🌰 Kacang"], ["🐨", "Koala", "🍃 Daun"]];
const animalFood = () => { const [e, n, f] = pick(FOOD_OF); return Q(`Apakah makanan kegemaran ${n}?`, e, f, FOOD_OF.map((x) => x[2]), { explain: `${n} suka makan ${f.replace(/^\S+ /, "").toLowerCase()}.` }); };
const LEGS = [["🐔", "Ayam", 2], ["🐦", "Burung", 2], ["🐱", "Kucing", 4], ["🐘", "Gajah", 4], ["🐜", "Semut", 6], ["🐝", "Lebah", 6], ["🕷️", "Labah-labah", 8], ["🐍", "Ular", 0], ["🐟", "Ikan", 0]];
const legs = () => { const [e, n, k] = pick(LEGS); return Q(`Berapa kaki ada pada ${n}?`, e, k, [0, 2, 4, 6, 8].filter((x) => x !== k), { explain: `${n} ada ${k} kaki.` }); };
const animalEn = () => { const a = pick(ANIMALS); return Q("What animal is this?", a.e, a.en, ANIMALS.map((x) => x.en), { lang: "en", explain: `${a.ms} = ${a.en}` }); };

// ---------- Corak Bijak (logic) ----------
const UNITS = [["🍎", "🍌"], ["⭐", "🌙"], ["🔴", "🔵", "🟡"], ["🐱", "🐶"], ["🌸", "🌼", "🌷"], ["🚗", "🚌", "🚲"], ["🔺", "🟦"], ["🍓", "🍓", "🍋"], ["🐟", "🐟", "🐢"], ["☀️", "☁️", "☁️"]];
const picPattern = () => {
  const unit = pick(UNITS), shown = rnd(unit.length + 2, unit.length * 2 + 2);
  const seq = Array.from({ length: shown }, (_, i) => unit[i % unit.length]);
  const ans = unit[shown % unit.length];
  const pool = [...new Set([...unit, ...pick(UNITS.filter((p) => p !== unit))])];
  return Q("Apakah gambar seterusnya?", `<span style="font-size:.55em">${seq.join(" ")} ❓</span>`, ans, pool,
    { optCls: "big-emoji", n: Math.min(4, pool.length), explain: `Corak berulang: ${unit.join(" ")}` });
};
const numPattern = blend(
  [4, () => { const step = pick([2, 3, 4, 5, 10]), down = Math.random() < 0.35, start = down ? rnd(30, 60) : rnd(0, 20);
    const seq = Array.from({ length: 4 }, (_, i) => start + (down ? -1 : 1) * i * step); const ans = start + (down ? -1 : 1) * 4 * step;
    return Q("Apakah nombor seterusnya?", `<span style="font-size:.6em">${seq.join(", ")}, ?</span>`, ans, [ans + step, ans - step, ans + 1, ans - 1].filter((x) => x >= 0), { explain: `Setiap kali ${down ? "tolak" : "tambah"} ${step}.` }); }],
  [3, () => { const start = rnd(1, 3); const seq = [start, start * 2, start * 4, start * 8]; const ans = start * 16;
    return Q("Apakah nombor seterusnya?", `<span style="font-size:.6em">${seq.join(", ")}, ?</span>`, ans, [ans + start * 8, ans - 2, start * 12, ans + 2], { explain: "Setiap nombor digandakan (× 2)." }); }],
  [3, () => { const a = rnd(1, 9), b = rnd(10, 19); const seq = [a, b, a + 1, b + 1, a + 2]; const ans = b + 2;
    return Q("Apakah nombor seterusnya?", `<span style="font-size:.6em">${seq.join(", ")}, ?</span>`, ans, [a + 3, b + 3, ans + 1, b], { explain: `Dua corak berselang: ${a}, ${a + 1}, ${a + 2}… dan ${b}, ${b + 1}, ${b + 2}…` }); }],
);
const GROUPS = {
  buah: ["🍎", "🍌", "🍇", "🍉", "🍓", "🍍", "🥭", "🍊"], haiwan: ["🐱", "🐶", "🐰", "🐘", "🦁", "🐸", "🐵", "🐮"],
  kenderaan: ["🚗", "🚌", "🚲", "✈️", "🚂", "⛵", "🚁", "🚜"], pakaian: ["👕", "👖", "👗", "🧢", "🧦", "👟", "🧥", "🧣"],
  alatTulis: ["✏️", "🖍️", "📏", "✂️", "📒", "🖊️", "📎", "📐"], sayur: ["🥕", "🥦", "🌽", "🍆", "🥬", "🥒", "🧅", "🫑"],
};
const GNAME = { buah: "buah", haiwan: "haiwan", kenderaan: "kenderaan", pakaian: "pakaian", alatTulis: "alat tulis", sayur: "sayur" };
const oddOne = () => {
  const [g, o] = sample(Object.keys(GROUPS), 2);
  const three = sample(GROUPS[g], 3), odd = pick(GROUPS[o]);
  return Q("Yang mana <b>LAIN</b> daripada yang lain?", "", odd, three, { optCls: "big-emoji", say: "Yang mana lain daripada yang lain?", explain: `Yang lain semuanya ${GNAME[g]}; ${odd} ialah ${GNAME[o]}.` });
};
const sameGroup = () => {
  const [g, ...others] = sample(Object.keys(GROUPS), 4);
  const [shown, ans] = sample(GROUPS[g], 2);
  return Q(`Yang mana sekumpulan dengan ${shown}?`, shown, ans, others.map((o) => pick(GROUPS[o])), { optCls: "big-emoji", explain: `${shown} dan ${ans} sama-sama ${GNAME[g]}.` });
};
const SEQS = [
  ["🥚", "🐣", "🐥", "🐔"], ["🌱", "🌿", "🪴", "🌳"], ["👶", "🧒", "🧑", "🧓"], ["🌅", "☀️", "🌇", "🌙"], ["🐛", "🛌", "🦋"],
  ["🥣", "🍳", "🥞"], ["🌑", "🌓", "🌕"], ["🛁", "🧼", "🧴"],
];
const SEQ_NAMES = { "🥚": "kitar hidup ayam", "🌱": "pokok membesar", "👶": "manusia membesar", "🌅": "pagi ke malam", "🐛": "kitar hidup rama-rama", "🥣": "langkah memasak", "🌑": "fasa bulan", "🛁": "mandi" };
const sequence = () => {
  const s = pick(SEQS.filter((x) => x.length >= 3)), i = rnd(0, s.length - 2);
  const pool = [...new Set(SEQS.flat())].filter((x) => x !== s[i + 1]);
  return Q(`Apa yang berlaku <b>selepas</b> ${s[i]}?`, `<span style="font-size:.6em">${s.slice(0, i + 1).join(" ➜ ")} ➜ ❓</span>`, s[i + 1], [...s.filter((x, j) => j !== i + 1), ...sample(pool, 3)],
    { optCls: "big-emoji", explain: `Urutan ${SEQ_NAMES[s[0]] || ""}: ${s.join(" ➜ ")}` });
};
const NAMES = ["Ali", "Mei", "Ravi", "Aina", "Danial", "Siti", "Kumar", "Lily"];
const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const riddle = blend(
  [4, () => {
    const [a, b, c] = sample(NAMES, 3);
    const [adj, most, least] = pick([["tinggi", "paling tinggi", "paling rendah"], ["laju", "paling laju", "paling perlahan"], ["tua", "paling tua", "paling muda"]]);
    const askMost = Math.random() < 0.5;
    return Q(`${a} lebih ${adj} daripada ${b}. ${b} lebih ${adj} daripada ${c}. Siapa <b>${askMost ? most : least}</b>?`, "🤔", askMost ? a : c, [a, b, c].filter((x) => x !== (askMost ? a : c)),
      { n: 3, explain: `Susun: ${a} > ${b} > ${c}. Jadi ${askMost ? a : c} ${askMost ? most : least}.` });
  }],
  [3, () => {
    const d = rnd(0, 6), k = pick([1, 2, -1]);
    const ans = HARI[(d + k + 7) % 7];
    const when = k === 1 ? "esok" : k === 2 ? "lusa" : "semalam";
    return Q(`Hari ini hari ${HARI[d]}. ${when[0].toUpperCase() + when.slice(1)} hari apa?`, "📅", ans, HARI, { explain: `${when} = ${k > 0 ? `${k} hari selepas` : "1 hari sebelum"} ${HARI[d]} → ${ans}` });
  }],
  [3, () => {
    const n = pick(NAMES), a = rnd(2, 6), b = rnd(1, a - 1);
    const [t, e] = pick([["gula-gula", "🍬"], ["belon", "🎈"], ["guli", "🔵"]]);
    return Q(`${n} ada ${a} ${t}. Dia beri ${b} kepada adik, kemudian ibu beri 1 lagi. Berapa ${t} ${n} sekarang?`, e, a - b + 1, [a - b, a + 1, a - b + 2, a].filter((x) => x !== a - b + 1),
      { explain: `${a} − ${b} = ${a - b}, kemudian + 1 = ${a - b + 1}.` });
  }],
);

// ---------- quick arithmetic for the balloon rush ----------
const rushWord = () => { const f = pick(FRUITS); return Q(`Find: <b>${f.en}</b>`, "", f.e, FRUITS.map((x) => x.e), { lang: "en", optCls: "big-emoji", say: f.en }); };
const rushMsWord = () => (Math.random() < 0.5 ? genPicWord() : genWordPic());

// =====================================================================
// cat: prasekolah | minda | arcade | kreatif | matematik | bahasa | dunia
export const MORE_GAMES = [
  {
    id: "kira-bersama", title: "Kira Bersama", emoji: "🧮", color: "#fff1c9", cat: "prasekolah", age: "3–6",
    desc: "Kira objek, banyak & sedikit, tambah dan tolak dengan gambar.",
    levels: [
      lv("Kira 1–5", genCount(5)), lv("Kira 1–10", genCount(10)), lv("Banyak & Sedikit", moreLess),
      lv("Sebut Nombor", numWord), lv("Tambah Bergambar", genAdd(5, true)), lv("Tolak Bergambar", genSub(10, true)),
    ],
  },
  {
    id: "bentuk-saiz", title: "Bentuk & Saiz", emoji: "🔷", color: "#e0f2ff", cat: "prasekolah", age: "3–6",
    desc: "Kenali bentuk, sisi, saiz & bentuk di sekeliling kita.",
    levels: [lv("Nama Bentuk", shapeName), lv("Cari Bentuk", shapeFind), lv("Besar & Kecil", sizeQ), lv("Bentuk di Sekeliling", around), lv("Bilangan Sisi", shapeSides), lv("Shapes in English", shapeEn)],
  },
  {
    id: "huruf-bunyi", title: "Huruf & Bunyi", emoji: "🔠", color: "#ffe4f1", cat: "prasekolah", age: "4–7",
    desc: "Huruf besar & kecil, huruf pertama, susunan abjad & suku kata.",
    levels: [lv("Huruf Besar & Kecil", caseMatch), lv("Huruf Pertama", firstMs), lv("Starts With…", firstEn), lv("Susunan Abjad", nextLetter), lv("Suku Kata Awal", genFirstSyl), lv("Cantum Suku Kata", genSyllable)],
  },
  {
    id: "dunia-haiwan", title: "Dunia Haiwan", emoji: "🦁", color: "#e8f8d8", cat: "dunia", age: "3–7",
    desc: "Bunyi, tempat tinggal, makanan & kaki haiwan.",
    levels: [lv("Bunyi Haiwan", sound), lv("Darat, Air atau Udara?", habitat), lv("Makanan Haiwan", animalFood), lv("Kira Kaki", legs), lv("Animals in English", animalEn)],
  },
  {
    id: "corak-bijak", title: "Corak Bijak", emoji: "🧩", color: "#efe7ff", cat: "minda", age: "5–9",
    desc: "Corak, urutan, mana lain & teka-teki logik.",
    levels: [lv("Corak Gambar", picPattern), lv("Mana Lain?", oddOne), lv("Sekumpulan", sameGroup), lv("Urutan Betul", sequence), lv("Corak Nombor", numPattern), lv("Teka-teki Logik", riddle)],
  },
  {
    id: "labirin-pipi", title: "Labirin Pipi", emoji: "🌀", color: "#dcfce7", cat: "minda", age: "4–12", type: "maze",
    desc: "Bantu Pipi Panda cari jalan ke ganjaran. Guna anak panah atau leret.",
    levels: [5, 7, 9, 11, 13, 15].map((n, i) => ({ name: `${["Mula", "Mudah", "Sederhana", "Mencabar", "Pakar", "Juara"][i]} ${n}×${n}`, size: n })),
  },
  {
    id: "sudoku-mini", title: "Sudoku Mini", emoji: "🔢", color: "#fef3c7", cat: "minda", age: "5–12", type: "sudoku",
    desc: "Isi grid supaya setiap baris, lajur & kotak ada setiap simbol sekali.",
    levels: [
      { name: "Buah 4×4", n: 4, blanks: 5, sym: "fruit" }, { name: "Haiwan 4×4", n: 4, blanks: 8, sym: "animal" },
      { name: "Nombor 4×4", n: 4, blanks: 10, sym: "num" }, { name: "Nombor 6×6", n: 6, blanks: 14, sym: "num" },
      { name: "Nombor 6×6 Sukar", n: 6, blanks: 20, sym: "num" },
    ],
  },
  {
    id: "balon-pantas", title: "Balon Pantas", emoji: "🎈", color: "#ffe0e0", cat: "arcade", age: "5–12", type: "rush",
    desc: "60 saat! Pecahkan belon jawapan betul sebanyak mungkin.",
    levels: [
      { name: "Tambah ≤10", gen: genAdd(10), goal: [6, 10, 14] }, { name: "Tolak ≤20", gen: genSub(20), goal: [5, 9, 13] },
      { name: "Tambah & Tolak ≤100", gen: genMixed100, goal: [4, 7, 10] }, { name: "Sifir Campur", gen: genTimes(0), goal: [5, 9, 13] },
      { name: "Bahagi", gen: genDivide, goal: [4, 8, 12] }, { name: "Baca BM", gen: rushMsWord, goal: [6, 10, 14] },
      { name: "English Fruits", gen: rushWord, goal: [6, 10, 14] },
    ],
  },
  {
    id: "ikut-rentak", title: "Ikut Rentak", emoji: "🎹", color: "#fce7f3", cat: "kreatif", age: "3–12", type: "simon",
    desc: "Dengar & ulang melodi zilofon. Ada mod main bebas untuk mencipta lagu sendiri!",
    levels: [4, 6, 8, 10, 12].map((n, i) => ({ name: `${["Do Re Mi", "Penyanyi", "Pemuzik", "Komposer", "Maestro"][i]} (${n} not)`, target: n })),
  },
  {
    id: "puzzle-gelongsor", title: "Puzzle Gelongsor", emoji: "🧊", color: "#e0e7ff", cat: "minda", age: "6–12", type: "slide",
    desc: "Gelongsorkan jubin sehingga tersusun 1, 2, 3…",
    levels: [
      { name: "3×3 Mudah", n: 3, mix: 8 }, { name: "3×3 Sederhana", n: 3, mix: 20 }, { name: "3×3 Sukar", n: 3, mix: 50 },
      { name: "4×4 Mudah", n: 4, mix: 16 }, { name: "4×4 Sukar", n: 4, mix: 50 },
    ],
  },
];

/** Category labels for the Games list filter (order = display order). */
export const GAME_CATS = [
  ["semua", "✨ Semua"], ["prasekolah", "🧸 Prasekolah"], ["minda", "🧠 Minda & Logik"], ["arcade", "⚡ Arcade Pantas"],
  ["kreatif", "🎨 Kreatif & Muzik"], ["matematik", "➗ Matematik"], ["bahasa", "🔤 Bahasa"], ["dunia", "🌍 Sains & Dunia"],
];
