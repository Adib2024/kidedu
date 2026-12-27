// Pipi Pintar — a practice round planned from this child's own data (pure functions, no storage).
//
// planSmart() decides WHAT to practise and says WHY, using only what the app already recorded:
//   • review questions that are due (Ulang Kaji Pintar boxes),
//   • chapters where recent answers were mostly wrong,
//   • the next chapter not started yet in each subject,
//   • chapters learnt a while ago (a quick "jangan lupa" check),
//   • and how well the child is doing lately — doing well brings more new material and a harder start,
//     struggling brings more review and an easier start.
// learningProfile() summarises the same data for parents: accuracy per subject, pace, when they learn.
import { SUBJECTS, STAGES, topics, activityId, parseActivity } from "./curriculum.js";

const DAY = 864e5;
export const SMART_SIZE = 10;

/** Accuracy per chapter "subject/year/topic" from answer logs (school attempts only). */
export function chapterStats(attempts, now = Date.now(), days = 30) {
  const by = new Map();
  for (const a of attempts) {
    if (a.category !== "sekolah" || !Array.isArray(a.answers)) continue;
    const t = new Date(a.created_at).getTime();
    if (!(now - t <= days * DAY)) continue;
    const p = parseActivity(a.activity_id);
    if (!p?.topic) continue;
    const key = `${p.subject}/${p.year}/${p.topic}`;
    const e = by.get(key) || { subject: p.subject, year: p.year, topic: p.topic, answered: 0, correct: 0, last: 0 };
    for (const q of a.answers) { e.answered++; if (q.a === q.c) e.correct++; }
    e.last = Math.max(e.last, t);
    by.set(key, e);
  }
  return by;
}

/** Recent accuracy over all school answers (last 14 days) → starting level 0 easy · 1 medium · 2 hard. */
export function recentLevel(attempts, now = Date.now()) {
  let answered = 0, correct = 0;
  for (const a of attempts) {
    if (a.category !== "sekolah" || !Array.isArray(a.answers) || now - new Date(a.created_at).getTime() > 14 * DAY) continue;
    for (const q of a.answers) { answered++; if (q.a === q.c) correct++; }
  }
  if (answered < 10) return { level: 1, accuracy: answered ? Math.round((correct / answered) * 100) : null, answered };
  const pct = Math.round((correct / answered) * 100);
  return { level: pct >= 85 ? 2 : pct < 60 ? 0 : 1, accuracy: pct, answered };
}

/**
 * The plan for one round: slots of { kind, subject, year, topic, title, emoji, n, reason } plus review count.
 * kinds: "review" (due saved questions), "weak", "new", "refresh" (learnt a while ago), "more" (top-up).
 */
export function planSmart({ grade, attempts = [], starsOf = () => 0, reviewItems = [], now = Date.now(), size = SMART_SIZE }) {
  const { level, accuracy } = recentLevel(attempts, now);
  const stats = chapterStats(attempts, now);
  const chapterStars = (s, y, t) => STAGES.reduce((n, g) => n + (starsOf(activityId(s, y, t, g.id)) || 0), 0);
  const subjects = SUBJECTS.filter((s) => topics(s.id, grade).length);
  const slots = [];
  let left = size;
  const add = (slot) => {
    const n = Math.min(slot.n, left);
    if (n <= 0) return;
    const same = slots.find((x) => x.subject === slot.subject && x.year === slot.year && x.topic === slot.topic);
    if (same) { same.n += n; left -= n; return; }
    slots.push({ ...slot, n });
    left -= n;
  };
  const topicOf = (s, y, id) => topics(s, y).find((t) => t.id === id);

  // 1. due review questions — struggling children get more of them
  const due = reviewItems.filter((x) => x.due <= now).length;
  const review = Math.min(due, level === 0 ? 4 : level === 1 ? 3 : 2);
  left -= review;

  // 2. weak chapters (≥ 5 answers in 30 days, < 70 % right), weakest first
  const weak = [...stats.values()].filter((e) => e.answered >= 5 && e.correct / e.answered < 0.7)
    .sort((a, b) => a.correct / a.answered - b.correct / b.answered).slice(0, level === 0 ? 3 : 2);
  for (const e of weak) {
    const t = topicOf(e.subject, e.year, e.topic);
    if (t) add({ kind: "weak", subject: e.subject, year: e.year, topic: t.id, title: t.title, emoji: t.emoji, n: level === 0 ? 2 : 2,
      reason: `${e.answered - e.correct} daripada ${e.answered} jawapan salah baru-baru ini` });
  }

  // 3. next chapter not started, one per subject — the subject practised least recently first
  const lastOf = (s) => Math.max(0, ...[...stats.values()].filter((e) => e.subject === s).map((e) => e.last));
  const fresh = subjects.slice().sort((a, b) => lastOf(a.id) - lastOf(b.id))
    .map((s) => ({ s, t: topics(s.id, grade).find((t) => (starsOf(activityId(s.id, grade, t.id, "latihan")) || 0) === 0) }))
    .filter((x) => x.t);
  for (const { s, t } of fresh.slice(0, level === 2 ? 3 : level === 1 ? 2 : 1)) {
    add({ kind: "new", subject: s.id, year: grade, topic: t.id, title: t.title, emoji: t.emoji, n: 2, reason: `Bab seterusnya dalam ${s.title}` });
  }

  // 4. learnt a while ago (has stars, not practised for 7+ days) — quick check so it is not forgotten
  const old = [];
  for (const s of subjects) for (const t of topics(s.id, grade)) {
    if (chapterStars(s.id, grade, t.id) === 0) continue;
    const e = stats.get(`${s.id}/${grade}/${t.id}`);
    if (!e || now - e.last >= 7 * DAY) old.push({ s, t, last: e?.last || 0 });
  }
  old.sort((a, b) => a.last - b.last);
  for (const { s, t } of old.slice(0, 2)) add({ kind: "refresh", subject: s.id, year: grade, topic: t.id, title: t.title, emoji: t.emoji, n: 1, reason: "Jangan lupa — sudah lama tidak diulang" });

  // 5. top up: more practice on the weak and new chapters first (up to 3 each), then this year's chapters
  for (let round = 0; left > 0 && round < 2; round++) {
    for (const sl of slots.filter((x) => (x.kind === "weak" || x.kind === "new") && x.n < 3)) if (left > 0) { sl.n++; left--; }
  }
  // 6. then from this year's chapters (started ones first, then the first chapters)
  const pool = subjects.flatMap((s) => topics(s.id, grade).map((t) => ({ s, t, st: chapterStars(s.id, grade, t.id) })))
    .sort((a, b) => (b.st > 0) - (a.st > 0) || a.t.index - b.t.index);
  for (let i = 0; left > 0 && pool.length && i < 40; i++) {
    const { s, t } = pool[i % Math.min(pool.length, 8)];
    add({ kind: "more", subject: s.id, year: grade, topic: t.id, title: t.title, emoji: t.emoji, n: 1, reason: "Latihan tambahan" });
  }
  return { level, accuracy, review, due, slots };
}

const HOUR_BANDS = [["pagi", 5, 12], ["tengah hari", 12, 15], ["petang", 15, 19], ["malam", 19, 29]];
const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];

/**
 * A parent-facing summary built only from recorded attempts (30 days). Returns null with fewer than 3.
 * { subjects:[{id,title,emoji,accuracy,answered}], pace:{secPerQ, label}, when:{band, day}, trend:{now, before, delta}, count }
 */
export function learningProfile(attempts, now = Date.now()) {
  const recent = attempts.filter((a) => now - new Date(a.created_at).getTime() <= 30 * DAY);
  if (recent.length < 3) return null;
  const subj = new Map();
  let qTime = 0, qCount = 0;
  const bands = new Map(), days = new Map();
  for (const a of recent) {
    const d = new Date(a.created_at);
    const h = d.getHours() < 5 ? d.getHours() + 24 : d.getHours();
    const band = HOUR_BANDS.find(([, from, to]) => h >= from && h < to)[0];
    bands.set(band, (bands.get(band) || 0) + 1);
    days.set(d.getDay(), (days.get(d.getDay()) || 0) + 1);
    if (a.category !== "sekolah" || !Array.isArray(a.answers)) continue;
    const p = parseActivity(a.activity_id);
    if (p?.subject) {
      const e = subj.get(p.subject) || { answered: 0, correct: 0 };
      for (const q of a.answers) { e.answered++; if (q.a === q.c) e.correct++; }
      subj.set(p.subject, e);
    }
    const ms = Number(a.duration_ms);
    if (ms > 0 && a.answers.length) { qTime += Math.min(ms, 30 * 60e3); qCount += a.answers.length; }
  }
  const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const acc = (from, to) => {
    let n = 0, c = 0;
    for (const a of attempts) {
      const age = now - new Date(a.created_at).getTime();
      if (a.category !== "sekolah" || !Array.isArray(a.answers) || age < from * DAY || age > to * DAY) continue;
      for (const q of a.answers) { n++; if (q.a === q.c) c++; }
    }
    return n >= 10 ? Math.round((c / n) * 100) : null;
  };
  const tNow = acc(0, 7), tBefore = acc(7, 14);
  const sec = qCount ? Math.round(qTime / qCount / 1000) : null;
  return {
    count: recent.length,
    subjects: SUBJECTS.filter((s) => subj.has(s.id)).map((s) => {
      const e = subj.get(s.id);
      return { id: s.id, title: s.title, emoji: s.emoji, answered: e.answered, accuracy: Math.round((e.correct / e.answered) * 100) };
    }),
    pace: sec == null ? null : { secPerQ: sec, label: sec <= 12 ? "pantas" : sec <= 30 ? "sederhana" : "teliti & perlahan" },
    when: { band: top(bands), day: days.size ? HARI[top(days)] : null },
    trend: { now: tNow, before: tBefore, delta: tNow != null && tBefore != null ? tNow - tBefore : null },
  };
}
