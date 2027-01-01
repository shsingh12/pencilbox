// Imposter: every phone works out the same roles from the game link, so no server is needed.
// Phones can't talk to each other, so each person locks their own vote and reveals on their own phone.
import { h, seg, started, finished, rng, shuffle, randInt, pick, type Lang } from './core';
import { IMP_CATS } from './data';

const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);
const btn = (text: string, onclick: () => void, cls = 'pg-btn') => h('button', { type: 'button', class: cls, text, onclick });

export interface ImpGame { code: string; names: string[]; cat: string; k: number; lang: Lang; round: number; seed: string }
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randInt(CODE_CHARS.length)]).join('');
const clean = (s: string) => s.replace(/[|\n\r]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20);

/** imp = game code, category, imposters, language. p = names. r = round number and that round's secret. */
export function decode(imp: string, p: string, r: string): ImpGame | null {
  const m = /^([A-Z0-9]{6})-([a-z]+)-([12])-(en|hi|hg)$/.exec(imp || '');
  const rm = /^(\d{1,3})\.([A-Z0-9]{6})$/.exec(r || '');
  if (!m || !rm) return null;
  const names = (p || '').split('|').map(clean).filter(Boolean);
  const k = +m[3];
  if (names.length < 3 || names.length > 12 || new Set(names.map((n) => n.toLowerCase())).size !== names.length) return null;
  if ((m[2] !== 'mix' && !IMP_CATS[m[2]]) || k >= names.length - 1) return null;
  return { code: m[1], names, cat: m[2], k, lang: m[4] as Lang, round: +rm[1], seed: rm[2] };
}
function shareUrl(g: ImpGame) {
  const u = new URL(location.href); u.search = ''; u.hash = '';
  u.searchParams.set('imp', `${g.code}-${g.cat}-${g.k}-${g.lang}`); u.searchParams.set('p', g.names.join('|')); u.searchParams.set('r', `${g.round}.${g.seed}`);
  return u.toString();
}
const nextRound = (g: ImpGame): ImpGame => ({ ...g, round: g.round + 1, seed: newCode() });

/** Same answer on every phone that has the same round link. */
export function roles(g: ImpGame) {
  const n = g.names.length;
  const r = rng(`${g.code}|${g.seed}|${g.round}|${g.cat}|${g.names.join('|')}|${g.k}`);
  const keys = Object.keys(IMP_CATS);
  const catKey = g.cat === 'mix' ? keys[Math.floor(r() * keys.length)] : g.cat;
  const cat = IMP_CATS[catKey];
  const wi = Math.floor(r() * cat.words.length);
  const word = cat.words[wi];
  const imposters = shuffle(Array.from({ length: n }, (_, i) => i), r).slice(0, g.k);
  const starter = Math.floor(r() * n);
  // Four choices for the imposter's guess: the real word and three others from the same category.
  const others = shuffle(cat.words.filter((_, i) => i !== wi), r).slice(0, 3);
  const choices = shuffle([word, ...others], r);
  return { cat, word, imposters, starter, choices };
}

// What this phone remembers about a game: its player, and whether it is the host's phone.
type Saved = { me: number; host?: boolean; round: number; vote?: number; locked?: boolean };
const load = (code: string): Saved => { try { return { me: -1, round: 0, ...JSON.parse(localStorage.getItem(`pb-imp-${code}`) || '{}') }; } catch { return { me: -1, round: 0 }; } };
const store = (code: string, s: Saved) => { try { localStorage.setItem(`pb-imp-${code}`, JSON.stringify(s)); } catch {} };

/* ---------- Host: set up a game ---------- */
export function imposter(root: HTMLElement, lang: Lang, fromLink?: ImpGame) {
  if (fromLink) return player(root, fromLink, lang);
  let cat = 'mix', how: 'link' | 'one' = 'link', k = 1;
  const list = h('div', { class: 'pg-names' });
  const err = h('p', { class: 'pg-err', 'aria-live': 'polite' });
  const kWrap = h('div', { class: 'pg-field' });
  const rows: HTMLInputElement[] = [];
  const drawK = () => {
    const two = rows.length >= 6;
    if (!two) k = 1;
    kWrap.replaceChildren(h('span', { text: L(lang, 'Imposters', 'इम्पोस्टर', 'Imposters') }), seg<number>(two ? [{ v: 1, label: '1' }, { v: 2, label: '2' }] : [{ v: 1, label: '1' }], k, (v) => (k = v)));
  };
  const addBtn = btn(L(lang, '+ Add player', '+ खिलाड़ी जोड़ो', '+ Player jodo'), () => addRow(true), 'pg-btn ghost');
  const relabel = () => { rows.forEach((r, i) => (r.placeholder = `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${i + 1}`)); addBtn.hidden = rows.length >= 12; };
  const addRow = (focus = false) => {
    if (rows.length >= 12) return;
    const inp = h('input', { class: 'field', maxlength: 20, 'aria-label': `Player ${rows.length + 1} name` }) as HTMLInputElement;
    const rm = h('button', { type: 'button', class: 'pg-x', 'aria-label': L(lang, 'Remove', 'हटाओ', 'Hatao'), text: '✕', onclick: () => { if (rows.length <= 3) return; rows.splice(rows.indexOf(inp), 1); row.remove(); relabel(); drawK(); } });
    const row = h('div', { class: 'pg-name-row' }, inp, rm);
    rows.push(inp); list.append(row); relabel(); drawK(); if (focus) inp.focus();
  };
  for (let i = 0; i < 4; i++) addRow();
  const catOpts = [{ v: 'mix', label: L(lang, 'Mixed', 'मिला-जुला', 'Mixed') }, ...Object.entries(IMP_CATS).map(([v, c]) => ({ v, label: pick(c.name, lang) }))];
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, '1. Who’s playing? (3 to 12)', '1. कौन खेल रहा है? (3 से 12)', '1. Kaun khel raha hai? (3 se 12)') }), list, addBtn),
    kWrap,
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, '2. Words from', '2. शब्द किस बारे में', '2. Words kis baare mein') }), seg<string>(catOpts, cat, (v) => (cat = v), 'Category')),
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, '3. How will you play?', '3. कैसे खेलोगे?', '3. Kaise kheloge?') }),
      seg<'link' | 'one'>([{ v: 'link', label: L(lang, 'Everyone on their own phone', 'सब अपने-अपने फ़ोन पर', 'Sab apne phone pe') }, { v: 'one', label: L(lang, 'Pass one phone around', 'एक ही फ़ोन घुमाकर', 'Ek phone ghuma ke') }], how, (v) => (how = v), 'How')),
    err,
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Create game', 'खेल बनाओ', 'Game banao'), onclick: () => {
      const names = rows.map((r, i) => clean(r.value) || `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${i + 1}`);
      if (new Set(names.map((x) => x.toLowerCase())).size !== names.length) { err.textContent = L(lang, 'Two players have the same name. Add a surname or initial.', 'दो खिलाड़ियों का नाम एक जैसा है। सरनेम या पहला अक्षर जोड़ दो।', 'Do players ka naam same hai. Surname ya initial jod do.'); return; }
      err.textContent = '';
      const g: ImpGame = { code: newCode(), names, cat, k, lang, round: 1, seed: newCode() };
      started('imposter', { players: names.length, how, cat });
      if (how === 'link') { store(g.code, { me: -1, host: true, round: 0 }); hostShare(root, g, lang); } else onePhone(root, g, lang);
    } }),
    rules(lang)));
}

function rules(lang: Lang) {
  return h('details', { class: 'pg-rules' }, h('summary', { text: L(lang, 'How to play', 'कैसे खेलें', 'Kaise khelein') }),
    h('ol', {},
      h('li', { text: L(lang, 'Everyone gets the same secret word, except the imposter, who only gets a hint.', 'सबको एक ही गुप्त शब्द मिलता है, सिवाय इम्पोस्टर के, जिसे सिर्फ़ एक इशारा मिलता है।', 'Sabko ek hi secret word milta hai, siwaay imposter ke, jise sirf ek hint milta hai.') }),
      h('li', { text: L(lang, 'Go round the circle. Each person says one word linked to the secret word. Don’t make it too obvious!', 'गोल घेरे में बारी-बारी, हर कोई शब्द से जुड़ा एक शब्द बोले। बहुत आसान इशारा मत देना!', 'Circle mein baari-baari, har koi word se juda ek word bole. Bahut obvious mat karna!') }),
      h('li', { text: L(lang, 'Discuss, then everyone locks their vote on their own phone. The imposter guesses the word instead.', 'चर्चा करो, फिर सब अपने फ़ोन पर वोट लॉक करें। इम्पोस्टर वोट की जगह शब्द का अंदाज़ा लगाएगा।', 'Discuss karo, phir sab apne phone pe vote lock karein. Imposter vote ki jagah word guess karega.') }),
      h('li', { text: L(lang, 'The host reveals the imposter and the word, then sends the next round’s link.', 'एक साथ रिवील करो। ज़ोर से गिनो कितनों ने इम्पोस्टर पकड़ा, और इम्पोस्टर ने शब्द सही बताया या नहीं।', 'Ek saath reveal karo. Zor se gino kitno ne imposter pakda, aur imposter ne word sahi bataya ya nahi.') })));
}

function hostShare(root: HTMLElement, g: ImpGame, lang: Lang) {
  scrollTo({ top: 0 });
  const url = shareUrl(g);
  history.replaceState(null, '', url + '#imposter');
  const first = g.round === 1;
  const msg = first ? `Join my Imposter game! Open the link and tap your name: ${url}` : `Imposter, round ${g.round}. Open this link for your new card: ${url}`;
  const copied = h('span', { class: 'pg-tip', 'aria-live': 'polite' });
  root.replaceChildren(h('div', { class: 'pg-host' },
    h('p', { class: 'pg-big', text: first ? 'Game ready! Share the link' : `Round ${g.round} ready! Share the new link` }),
    first ? h('p', { text: g.names.join(' · ') }) : h('p', { class: 'pg-tip', text: 'Everyone opens this new link. Their name is remembered, so they go straight to their card.' }),
    h('div', { class: 'pg-actions' },
      h('a', { class: 'pg-go wa', href: `https://wa.me/?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener', text: 'Send on WhatsApp' }),
      btn('Copy link', async () => { try { await navigator.clipboard.writeText(url); copied.textContent = 'Copied ✓'; } catch { copied.textContent = url; } })),
    copied,
    first ? h('p', { class: 'pg-tip', text: 'You’re the host: only your phone can reveal the imposter and start the next round. Nobody’s word is sent anywhere.' }) : '',
    btn('Open my card →', () => player(root, g, lang), 'pg-go')));
}

const imposterLine = (g: ImpGame, lang: Lang, imposters: number[]) =>
  `${L(lang, imposters.length > 1 ? 'Imposters' : 'Imposter', 'इम्पोस्टर', imposters.length > 1 ? 'Imposters' : 'Imposter')}: ${imposters.map((x) => g.names[x]).join(', ')}`;

/* ---------- Each player's phone ---------- */
function player(root: HTMLElement, g: ImpGame, lang: Lang) {
  let s = load(g.code);
  if (s.round !== g.round) { s = { me: s.me, host: s.host, round: g.round }; store(g.code, s); } // a new round clears the old vote
  const save = () => store(g.code, s);

  const choose = () => {
    const grid = h('div', { class: 'pg-pick' }, ...g.names.map((n, i) => btn(n, () => { s.me = i; save(); card(); }, 'pg-opt')));
    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-big', text: 'Tap your name' }),
      h('p', { class: 'pg-tip', text: 'Only your own name. Picking someone else’s spoils the game!' }),
      grid, rules(lang)));
  };

  const card = () => {
    const { cat, word, imposters, starter, choices } = roles(g);
    const me = s.me, isImp = imposters.includes(me);
    const face = h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') },
      isImp ? h('p', { class: 'pg-big', text: '🤫 You are the IMPOSTER' }) : h('p', { class: 'muted', text: 'Your word' }),
      isImp ? h('p', { text: `Hint: ${pick(cat.hint, lang)}` }) : h('p', { class: 'pg-word', text: pick(word, lang) }),
      isImp && g.k > 1 ? h('p', { class: 'pg-tip', text: 'There is one more imposter.' }) : '');
    const cover = h('button', { type: 'button', class: 'pg-cover' }, h('b', { text: 'Tap to see your card' }), h('small', { text: 'Tap the card again to hide it' }));
    const box = h('div', { class: 'pg-secret-box' }, face, cover);
    cover.onclick = () => box.classList.add('open');
    face.onclick = () => box.classList.remove('open');

    // Voting: everyone but the imposter picks a name; the imposter guesses the word. Only the host reveals.
    const vote = h('div', { class: 'pg-vote' });
    const drawVote = () => {
      if (s.locked && s.vote !== undefined) {
        vote.replaceChildren(
          h('p', { class: 'pg-status', text: `🔒 Your ${isImp ? 'guess' : 'vote'}: ${isImp ? pick(choices[s.vote], lang) : g.names[s.vote]}` }),
          h('p', { class: 'pg-tip', text: s.host ? 'When everyone has locked, reveal below.' : 'The host will reveal the imposter. Remember your vote!' }));
        return;
      }
      const opts = isImp ? choices.map((c, i) => ({ i, label: pick(c, lang) })) : g.names.map((n, i) => ({ i, label: n })).filter((x) => x.i !== me);
      const lockBtn = btn('Lock my vote', () => { if (s.vote === undefined) return; s.locked = true; save(); drawVote(); }, 'pg-go') as HTMLButtonElement;
      lockBtn.disabled = s.vote === undefined;
      const chips = h('div', { class: 'pg-pick' }, ...opts.map((o) => {
        const b = btn(o.label, () => { s.vote = o.i; save(); chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); lockBtn.disabled = false; }, 'pg-opt');
        b.setAttribute('aria-pressed', String(s.vote === o.i)); return b;
      }));
      vote.replaceChildren(
        h('p', { class: 'pg-big', text: isImp ? 'Guess the secret word' : 'Who is the imposter?' }),
        h('p', { class: 'pg-tip', text: 'Vote after the discussion. Once locked, it can’t be changed.' }),
        chips, lockBtn);
    };
    drawVote();

    // Host-only controls.
    let hostBox: HTMLElement | string = '';
    if (s.host) {
      const out = h('div', { class: 'pg-reveal', hidden: true });
      hostBox = h('div', { class: 'pg-hostbox' },
        h('p', { class: 'pg-status', text: '👑 Host controls' }),
        h('div', { class: 'pg-actions' },
          btn('Reveal the imposter', () => {
            if (!confirm('Reveal the imposter to the room? Do this only after everyone has locked their vote.')) return;
            out.hidden = false;
            out.replaceChildren(
              h('p', { class: 'pg-big', text: `${imposters.length > 1 ? 'Imposters' : 'Imposter'}: ${imposters.map((x) => g.names[x]).join(', ')}` }),
              h('p', { text: `The word was: ${pick(word, lang)}` }),
              h('p', { class: 'pg-tip', text: 'Read it out. Who caught them? Did the imposter guess the word?' }));
            finished('imposter', { round: g.round });
          }),
          btn('Start next round →', () => { const ng = nextRound(g); hostShare(root, ng, lang); }, 'pg-go')),
        out);
    }

    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-status', text: `Round ${g.round} · ${g.names[me]}${s.host ? ' · Host' : ''}` }),
      box,
      h('p', { text: `${g.names[starter]} starts. Go clockwise.` }),
      vote,
      hostBox,
      !s.host ? h('p', { class: 'pg-tip', text: 'The host will send the next round’s link in the group.' }) : '',
      btn('Not me? Change name', () => {
        if (!confirm('Change your name? Only do this if you tapped the wrong one.')) return;
        s.me = -1; s.vote = undefined; s.locked = false; save(); choose();
      }, 'pg-link')));
  };
  s.me >= 0 && s.me < g.names.length ? card() : choose();
}

/* ---------- One phone passed around ---------- */
function onePhone(root: HTMLElement, g: ImpGame, lang: Lang) {
  const round = g.round;
  const { cat, word, imposters, starter } = roles(g);
  let i = 0;
  const step = () => {
    if (i >= g.names.length) return vote();
    const isImp = imposters.includes(i), name = g.names[i];
    root.replaceChildren(h('div', { class: 'pg-pass' },
      h('p', { class: 'pg-status', text: `${L(lang, 'Round', 'राउंड', 'Round')} ${round}` }),
      h('p', { class: 'pg-big', text: `📱 ${L(lang, 'Pass the phone to', 'फ़ोन दो', 'Phone do')} ${name}` }),
      btn(`${L(lang, 'I’m', 'मैं हूँ', 'Main hoon')} ${name} →`, () => {
        root.replaceChildren(h('div', { class: 'pg-pass' },
          h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') }, isImp
            ? h('p', { class: 'pg-big', text: L(lang, '🤫 You are the IMPOSTER', '🤫 आप इम्पोस्टर हो', '🤫 Aap IMPOSTER ho') })
            : h('p', { class: 'pg-word', text: pick(word, lang) }), isImp ? h('p', { text: `${L(lang, 'Hint', 'इशारा', 'Hint')}: ${pick(cat.hint, lang)}` }) : ''),
          btn(L(lang, 'Hide & pass on →', 'छुपाओ और आगे दो →', 'Chhupao aur aage do →'), () => { i++; step(); }, 'pg-go')));
      }, 'pg-go')));
  };
  const vote = () => {
    let pickI = -1;
    const go = btn(L(lang, 'Reveal', 'रिवील करो', 'Reveal karo'), () => {
      const caught = imposters.includes(pickI);
      finished('imposter', { round, how: 'one' });
      root.replaceChildren(h('div', { class: 'pg-host' }, h('div', { class: 'pg-reveal' },
        h('p', { class: 'pg-big', text: caught ? L(lang, '✅ You caught the imposter!', '✅ इम्पोस्टर पकड़ा गया!', '✅ Imposter pakda gaya!') : L(lang, '❌ Wrong person! Imposter wins', '❌ ग़लत इंसान! इम्पोस्टर जीता', '❌ Galat insaan! Imposter jeeta') }),
        h('p', { text: imposterLine(g, lang, imposters) }),
        h('p', { text: `${L(lang, 'The word was', 'शब्द था', 'Word tha')}: ${pick(word, lang)}` })),
        caught ? h('p', { class: 'pg-tip', text: L(lang, 'Last chance: if the imposter says the word out loud now, they still win.', 'आख़िरी मौका: अगर इम्पोस्टर अभी शब्द बता दे, तो वो फिर भी जीतता है।', 'Last chance: agar imposter abhi word bata de, toh woh phir bhi jeetta hai.') }) : '',
        btn(L(lang, 'Next round →', 'अगला राउंड →', 'Agla round →'), () => onePhone(root, nextRound(g), lang), 'pg-go')));
    }, 'pg-go') as HTMLButtonElement;
    go.disabled = true;
    const chips = h('div', { class: 'pg-pick' }, ...g.names.map((n, k) => { const b = btn(n, () => { pickI = k; chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); go.disabled = false; }, 'pg-opt'); return b; }));
    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-big', text: L(lang, 'Everyone has seen their card 👀', 'सबने अपना कार्ड देख लिया 👀', 'Sabne apna card dekh liya 👀') }),
      h('p', { text: `${g.names[starter]} ${L(lang, 'starts. Go clockwise.', 'से शुरू करो, घड़ी की दिशा में।', 'se shuru karo, clockwise.')}` }),
      h('p', { class: 'pg-big', text: L(lang, 'Who did the group vote out?', 'ग्रुप ने किसे चुना?', 'Group ne kise chuna?') }),
      h('p', { class: 'pg-tip', text: L(lang, 'Discuss, count hands, then tap the name with the most votes.', 'चर्चा करो, हाथ उठवाकर गिनो, फिर सबसे ज़्यादा वोट वाले का नाम दबाओ।', 'Discuss karo, haath uthwa ke gino, phir sabse zyada vote wale ka naam dabao.') }),
      chips, go));
  };
  step();
}
