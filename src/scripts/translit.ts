// Phonetic English → Indian script typing. Builds Devanagari first, then maps to other
// Brahmic scripts by their parallel Unicode layout (with fixes for letters a script lacks).

const CONS: [string, string][] = [
  ['ksh', 'क्ष'], ['gy', 'ज्ञ'], ['chh', 'छ'], ['Ch', 'छ'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['Th', 'ठ'], ['Dh', 'ढ'], ['th', 'थ'], ['dh', 'ध'],
  ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'], ['Sh', 'ष'], ['Rh', 'ढ़'], ['NY', 'ञ'], ['NG', 'ङ'],
  ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['T', 'ट'], ['D', 'ड'], ['N', 'ण'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['f', 'फ़'],
  ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['L', 'ळ'], ['v', 'व'], ['w', 'व'], ['s', 'स'], ['S', 'श'], ['h', 'ह'], ['z', 'ज़'], ['q', 'क़'], ['x', 'क्ष'], ['R', 'ड़'],
  ['K', 'ख'], ['G', 'घ'], ['J', 'झ'], ['P', 'फ'], ['B', 'भ'],
];
// [latin, independent vowel, sign after a consonant]
const VOW: [string, string, string][] = [
  ['RRi', 'ऋ', 'ृ'], ['aa', 'आ', 'ा'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'], ['ou', 'औ', 'ौ'], ['ee', 'ई', 'ी'], ['ii', 'ई', 'ी'], ['oo', 'ऊ', 'ू'], ['uu', 'ऊ', 'ू'],
  ['A', 'आ', 'ा'], ['I', 'ई', 'ी'], ['U', 'ऊ', 'ू'], ['E', 'ऐ', 'ै'], ['O', 'औ', 'ौ'],
  ['a', 'अ', ''], ['i', 'इ', 'ि'], ['u', 'उ', 'ु'], ['e', 'ए', 'े'], ['o', 'ओ', 'ो'],
];
const SIGNS: [string, string][] = [['M', 'ं'], ['H', 'ः'], ['~', 'ँ'], ['^', '्'], ['||', '॥'], ['|', '।'], ['.N', 'ँ']];
const NO_BINDU = new Set(['न', 'म', 'य', 'र', 'ल', 'व', 'ह']);
const HALANT = '्';

export interface Opts { bindu: boolean; digits: boolean; hindi?: boolean; schwa?: boolean }
// Hindi words people type “as they sound”, where the sound rules above would go wrong
const WORDS: Record<string, string> = {
  hain: 'हैं', main: 'मैं', mein: 'में', me: 'में', nahin: 'नहीं', nahi: 'नहीं', hoon: 'हूँ', hun: 'हूँ', hu: 'हूँ', kyun: 'क्यों', kyon: 'क्यों', yahan: 'यहाँ', wahan: 'वहाँ', vahan: 'वहाँ', kahan: 'कहाँ',
  haan: 'हाँ', maa: 'माँ', ki: 'की', ke: 'के', ka: 'का', ko: 'को', se: 'से', bhi: 'भी', hi: 'ही', aur: 'और', ek: 'एक', kuch: 'कुछ', sab: 'सब', ye: 'ये', yeh: 'यह', woh: 'वह', wo: 'वो',
};

/** Convert one run of Latin letters (a word) to Devanagari. */
export function toDeva(word: string, o: Opts = { bindu: true, digits: false }): string {
  if (/^[HM][a-z]/.test(word)) word = word[0].toLowerCase() + word.slice(1); // a word can't start with ः or ं (phone auto-capitals)
  if (o.hindi && WORDS[word.toLowerCase()] && /^[a-z]/i.test(word)) return WORDS[word.toLowerCase()];
  let out = '', prevCons = false, i = 0;
  const startsWith = (s: string) => word.startsWith(s, i);
  const nextCons = (from: number) => { for (const [l, d] of CONS) if (word.startsWith(l, from)) return d; return null; };
  while (i < word.length) {
    const sg = SIGNS.find(([l]) => startsWith(l));
    if (sg) { out += sg[1]; i += sg[0].length; prevCons = false; continue; }
    const v = VOW.find(([l]) => startsWith(l));
    if (v) {
      i += v[0].length;
      const last = i === word.length || !/[A-Za-z]/.test(word[i]);
      // Hindi drops the final “a” sound, so a typed final a means आ (mera → मेरा); a final i is usually ई (paani → पानी)
      const use = o.schwa && last && i > 1 && v[0] === 'a' && prevCons ? VOW.find(([l]) => l === 'aa')! : o.schwa && last && i > 1 && v[0] === 'i' ? VOW.find(([l]) => l === 'ii')! : v;
      out += prevCons ? use[2] : use[1]; prevCons = false; continue;
    }
    const c = CONS.find(([l]) => startsWith(l));
    if (c) {
      i += c[0].length;
      // n before another consonant → anusvara (हिंदी), if the option is on
      if (o.bindu && c[1] === 'न' && !prevCons) { const nx = nextCons(i); if (nx && !NO_BINDU.has(nx[0]) && out.length) { out += 'ं'; continue; } }
      if (prevCons) out += HALANT;
      out += c[1]; prevCons = true; continue;
    }
    const ch = word[i];
    out += o.digits && /[0-9]/.test(ch) ? String.fromCharCode(0x966 + +ch) : ch;
    prevCons = false; i++;
  }
  return out.normalize('NFD'); // nukta letters as base + ़, so they map to other scripts
}

export const LANGS: Record<string, { name: string; native: string; base: number; sample: string }> = {
  hi: { name: 'Hindi', native: 'हिन्दी', base: 0x900, sample: 'namaste' },
  mr: { name: 'Marathi', native: 'मराठी', base: 0x900, sample: 'namaskaar' },
  ne: { name: 'Nepali', native: 'नेपाली', base: 0x900, sample: 'namaste' },
  sa: { name: 'Sanskrit', native: 'संस्कृतम्', base: 0x900, sample: 'namaH' },
  bn: { name: 'Bengali', native: 'বাংলা', base: 0x980, sample: 'nomoshkaar' },
  gu: { name: 'Gujarati', native: 'ગુજરાતી', base: 0xa80, sample: 'namaste' },
  or: { name: 'Odia', native: 'ଓଡ଼ିଆ', base: 0xb00, sample: 'namaskaara' },
  te: { name: 'Telugu', native: 'తెలుగు', base: 0xc00, sample: 'namaskaaram' },
  kn: { name: 'Kannada', native: 'ಕನ್ನಡ', base: 0xc80, sample: 'namaskaara' },
};
// Letters a script doesn't have → nearest letter it does have (as Devanagari code points)
const FIX: Record<string, Record<number, string>> = {
  bn: { 0x935: 'ব', 0x933: 'ল', 0x90e: 'এ', 0x912: 'ও' },
  gu: { 0x90c: 'ઌ' },
  or: {},
  te: { 0x93c: '' }, // no nukta
  kn: {},
};
/** Map Devanagari text to another script. Danda (।॥) and digits stay shared. */
export function fromDeva(s: string, lang: string): string {
  const L = LANGS[lang]; if (!L || L.base === 0x900) return s;
  const fix = FIX[lang] || {};
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c >= 0x900 && c <= 0x97f && c !== 0x964 && c !== 0x965) {
      if (c in fix) { out += fix[c]; continue; }
      if (c >= 0x966 && c <= 0x96f) { out += String.fromCodePoint(L.base + (c - 0x900)); continue; }
      out += String.fromCodePoint(L.base + (c - 0x900));
    } else out += ch;
  }
  return out;
}

export interface Run { lang: string; bindu: boolean; digits: boolean; danda: boolean }
/** Convert every Latin word in a piece of text. */
export function translit(latin: string, r: Run): string {
  return latin.replace(/[A-Za-z~^|][A-Za-z~^|.]*/g, (w) => word(w, r)[0]);
}
/** One word → best guess first, then other likely spellings. */
export function word(w: string, r: Run): string[] {
  const trail = w.match(/\.+$/)?.[0] || '', core = trail ? w.slice(0, -trail.length) : w;
  const end = trail ? (r.danda && trail === '.' && ['hi', 'mr', 'ne', 'sa'].includes(r.lang) ? '।' : trail) : '';
  const base = { bindu: r.bindu, digits: r.digits };
  const tries = [
    { ...base, hindi: r.lang === 'hi', schwa: ['hi', 'mr', 'ne'].includes(r.lang) },
    { ...base, hindi: false, schwa: false },
    { ...base, hindi: false, schwa: ['hi', 'mr', 'ne'].includes(r.lang) },
    { ...base, bindu: !r.bindu, hindi: false, schwa: false },
  ];
  const out: string[] = [];
  for (const t of tries) { const v = fromDeva(toDeva(core, t), r.lang) + end; if (!out.includes(v)) out.push(v); }
  return out;
}
