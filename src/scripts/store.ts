import { trackUse } from './analytics';
// On-device storage: pins, usage counts (for a future Recently used row) and the chosen group.
// Nothing here leaves the browser. Every call is wrapped: storage can be missing or full.
const KEY = 'pb.v1';
interface State { pins: string[]; uses: Record<string, number>; last: Record<string, number>; group?: string }
const blank = (): State => ({ pins: [], uses: {}, last: {} });

export function load(): State {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); }
}
function save(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode or full */ } }

export function isPinned(slug: string) { return load().pins.includes(slug); }
export function togglePin(slug: string): boolean {
  const s = load();
  const on = !s.pins.includes(slug);
  s.pins = on ? [slug, ...s.pins].slice(0, 16) : s.pins.filter((p) => p !== slug);
  save(s);
  return on;
}
/** Count a real use (a result produced), not a page view. */
export function recordUse(slug: string) {
  trackUse(slug);
  const s = load();
  s.uses[slug] = (s.uses[slug] || 0) + 1;
  s.last[slug] = Date.now();
  save(s);
}
export function pins(): string[] { return load().pins; }
/** Tools used on this device, newest first. */
export function recent(limit = 8): string[] { const l = load().last || {}; return Object.keys(l).sort((a, b) => l[b] - l[a]).slice(0, limit); }
export function clearRecent() { const s = load(); s.last = {}; save(s); }
/** Pins first, then most-used (recent uses weigh more). */
export function myBox(limit = 16): string[] {
  const s = load();
  const week = 7 * 864e5, now = Date.now();
  const score = (k: string) => (s.uses[k] || 0) * (now - (s.last[k] || 0) < week ? 2 : 1);
  const used = Object.keys(s.uses).filter((k) => !s.pins.includes(k)).sort((a, b) => score(b) - score(a));
  return [...s.pins, ...used].slice(0, limit);
}
export function getGroup() { return load().group; }
export function setGroup(g: string) { const s = load(); s.group = g; save(s); }
