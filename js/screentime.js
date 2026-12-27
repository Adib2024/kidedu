// Optional daily screen-time limit, set by a parent per child. OFF by default.
// Usage: seconds of foreground time in Kids Mode, per child per day, counted on each device; with an
// account, every device reports its own usage and the parent's report adds them together (store.syncUsage).
// It is a gentle reminder for families, not a lock: a parent can always extend it after the adult question.
import { todayKey } from "./util.js";

const ls = () => { try { return globalThis.localStorage; } catch { return null; } };
const read = (k, d) => { try { return JSON.parse(ls()?.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { ls()?.setItem(k, JSON.stringify(v)); } catch {} };

export const LIMIT_CHOICES = [0, 15, 30, 45, 60, 90, 120]; // minutes, 0 = no limit
export const WARN_BEFORE = 5 * 60; // seconds

const cfgKey = (id) => `ppl_st_${id}`;
const useKey = (id) => `ppl_use_${id}`;

/** { limit: minutes (0 = off), extra: { [day]: minutes added by a parent } } */
export function limitOf(childId) { return read(cfgKey(childId), { limit: 0, extra: {} }); }
export function setLimit(childId, minutes) {
  const c = limitOf(childId);
  write(cfgKey(childId), { ...c, limit: LIMIT_CHOICES.includes(minutes) ? minutes : 0 });
}
export function extendToday(childId, minutes = 15, day = todayKey()) {
  const c = limitOf(childId);
  write(cfgKey(childId), { ...c, extra: { [day]: (c.extra?.[day] || 0) + minutes } }); // only today's extension is kept
}

/** Seconds used per day: { "2026-12-26": 930, … } (last 35 days kept). */
export function usageOf(childId) {
  const u = { ...localUsageOf(childId) };
  for (const [d, sec] of Object.entries(read(remoteKey(childId), {}))) u[d] = (u[d] || 0) + sec;
  return u;
}
/** Seconds counted on THIS device only (what it reports to the family account). */
export function localUsageOf(childId) { return read(useKey(childId), {}); }
/** Usage reported by the family's other devices (summed per day), merged into usageOf(). */
export function setRemoteUsage(childId, perDay) { write(remoteKey(childId), perDay || {}); }
const remoteKey = (id) => `ppl_use_remote_${id}`;
export function usedToday(childId, day = todayKey()) { return usageOf(childId)[day] || 0; }
export function addUsage(childId, seconds, day = todayKey()) {
  const u = localUsageOf(childId);
  u[day] = (u[day] || 0) + seconds;
  const keep = Object.keys(u).sort().slice(-35);
  write(useKey(childId), Object.fromEntries(keep.map((k) => [k, u[k]])));
}

/** null when no limit; otherwise seconds remaining today (never negative). */
export function remaining(childId, day = todayKey()) {
  const c = limitOf(childId);
  if (!c.limit) return null;
  const allowed = (c.limit + (c.extra?.[day] || 0)) * 60;
  return Math.max(0, allowed - usedToday(childId, day));
}
export const fmtMin = (sec) => {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} j ${m % 60} min`;
};

/**
 * Start counting foreground time. `ctx()` returns { childId, kidsMode } for the current screen.
 * onWarn(childId, secondsLeft) fires once per day near the end; onLimit(childId) when time is up.
 */
export function startTracker(ctx, { onWarn, onLimit, step = 15 } = {}) {
  let last = Date.now();
  const warned = new Set();
  const tick = () => {
    const now = Date.now();
    const sec = Math.min(step * 2, Math.round((now - last) / 1000)); // cap: a sleeping tab never counts a long gap
    last = now;
    const { childId, kidsMode } = ctx();
    if (!childId || !kidsMode || document.visibilityState !== "visible") return;
    addUsage(childId, sec);
    const left = remaining(childId);
    if (left == null) return;
    const wk = `${childId}:${todayKey()}`;
    if (left > 0 && left <= WARN_BEFORE && !warned.has(wk)) { warned.add(wk); onWarn?.(childId, left); }
    if (left === 0) onLimit?.(childId);
  };
  const id = setInterval(tick, step * 1000);
  document.addEventListener("visibilitychange", () => { last = Date.now(); });
  return () => clearInterval(id);
}
