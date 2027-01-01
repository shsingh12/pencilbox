// Shared helpers for the party games. Everything runs in the browser; nothing is sent anywhere.
import { track } from '../analytics';

export type Lang = 'en' | 'hi' | 'hg';
export type T3 = [string, string, string]; // English, Hindi, Hinglish

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'hg', label: 'Hinglish' },
];

const KEY = 'pb-party-lang';
export function getLang(def: Lang = 'en'): Lang {
  try { const v = localStorage.getItem(KEY) as Lang | null; if (v === 'en' || v === 'hi' || v === 'hg') return v; } catch {}
  return def;
}
export function setLang(l: Lang) { try { localStorage.setItem(KEY, l); } catch {} }
export const pick = (t: T3, l: Lang) => t[l === 'en' ? 0 : l === 'hi' ? 1 : 2];

/** Small seeded generator, so every phone that has the same code gets the same result. */
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle<T>(arr: T[], r: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const randInt = (n: number, r: () => number = Math.random) => Math.floor(r() * n);

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, any> = {}, ...kids: (Node | string | null | false)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const k of kids) if (k) e.append(k);
  return e;
}

/** A row of pill buttons; returns the element. */
export function seg<V extends string | number>(opts: { v: V; label: string }[], cur: V, on: (v: V) => void, label = '') {
  const wrap = h('div', { class: 'pg-seg', role: 'group', 'aria-label': label });
  for (const o of opts) {
    const b = h('button', { type: 'button', 'aria-pressed': String(o.v === cur), text: o.label, onclick: () => {
      wrap.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true'); on(o.v);
    } });
    wrap.append(b);
  }
  return wrap;
}

export function started(game: string, extra: Record<string, string | number> = {}) { track('game_started', { game, ...extra }); }
export function finished(game: string, extra: Record<string, string | number> = {}) { track('game_finished', { game, ...extra }); }

export const COLORS = ['#FF5C8A', '#4B45C9', '#13A37A', '#F59E0B'];
export const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
