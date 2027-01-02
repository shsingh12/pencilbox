// Imposter: every phone works out the same roles from the game link, so no server is needed.
// Phones can't talk to each other, so each person locks their own vote and reveals on their own phone.
import { h, seg, started, finished, rng, shuffle, randInt, pick, type Lang } from './core';
import { IMP_CATS } from './data';

const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);
const btn = (text: string, onclick: () => void, cls = 'pg-btn') => h('button', { type: 'button', class: cls, text, onclick });

export interface ImpGame { code: string; names: string[]; cat: string; k: number; lang: Lang } // names[0] is the host
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randInt(CODE_CHARS.length)]).join('');
const clean = (s: string) => s.replace(/[|\n\r]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20);

/** imp = game code, category, imposters, language. p = names, host first. The same link works for every round. */
export function decode(imp: string, p: string): ImpGame | null {
  const m = /^([A-Z0-9]{6})-([a-z]+)-([12])-(en|hi|hg)$/.exec(imp || '');
  if (!m) return null;
  const names = (p || '').split('|').map(clean).filter(Boolean);
  const k = +m[3];
  if (names.length < 3 || names.length > 12 || new Set(names.map((n) => n.toLowerCase())).size !== names.length) return null;
  if ((m[2] !== 'mix' && !IMP_CATS[m[2]]) || k >= names.length - 1) return null;
  return { code: m[1], names, cat: m[2], k, lang: m[4] as Lang };
}
function shareUrl(g: ImpGame) {
  const u = new URL(location.href); u.search = ''; u.hash = '';
  u.searchParams.set('imp', `${g.code}-${g.cat}-${g.k}-${g.lang}`); u.searchParams.set('p', g.names.join('|'));
  return u.toString();
}

/* Round codes. From round 2 the host's phone makes a 4-digit code and reads it out; players type it in.
   The last digit is a check digit, so a typo is caught instead of silently giving a different word. */
const check = (g: ImpGame, round: number, three: string) => String(Math.floor(rng(`${g.code}|${round}|${three}`)() * 10));
const makeRoundCode = (g: ImpGame, round: number) => { const t = String(randInt(1000)).padStart(3, '0'); return t + check(g, round, t); };
const validRoundCode = (g: ImpGame, round: number, c: string) => /^\d{4}$/.test(c) && check(g, round, c.slice(0, 3)) === c[3];

/** Same answer on every phone for the same game, round and round code. */
export function roles(g: ImpGame, round = 1, rc = '') {
  const n = g.names.length;
  const r = rng(`${g.code}|${round}|${rc}|${g.cat}|${g.names.join('|')}|${g.k}`);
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

// What this phone remembers about a game: its player, whether it is the host's phone, and the current round.
type Saved = { me: number; host?: boolean; round: number; rc: string; vote?: number; locked?: boolean };
const load = (code: string): Saved => { try { return { me: -1, round: 1, rc: '', ...JSON.parse(localStorage.getItem(`pb-imp-${code}`) || '{}') }; } catch { return { me: -1, round: 1, rc: '' }; } };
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
  const relabel = () => { rows.forEach((r, i) => (r.placeholder = i === 0 ? 'Your name (you’re the host)' : `Player ${i + 1}`)); addBtn.hidden = rows.length >= 12; };
  const addRow = (focus = false) => {
    if (rows.length >= 12) return;
    const inp = h('input', { class: 'field', maxlength: 20, 'aria-label': `Player ${rows.length + 1} name` }) as HTMLInputElement;
    const rm = h('button', { type: 'button', class: 'pg-x', 'aria-label': L(lang, 'Remove', 'हटाओ', 'Hatao'), text: '✕', onclick: () => { if (rows.length <= 3 || inp === rows[0]) return; rows.splice(rows.indexOf(inp), 1); row.remove(); relabel(); drawK(); } });
    const row = h('div', { class: 'pg-name-row' }, inp, rows.length ? rm : h('span', { class: 'pg-crown', title: 'Host', text: '👑' }));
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
      if (!clean(rows[0].value)) { err.textContent = 'Add your name first. You’re the host.'; rows[0].focus(); return; }
      const names = rows.map((r, i) => clean(r.value) || `Player ${i + 1}`);
      if (new Set(names.map((x) => x.toLowerCase())).size !== names.length) { err.textContent = L(lang, 'Two players have the same name. Add a surname or initial.', 'दो खिलाड़ियों का नाम एक जैसा है। सरनेम या पहला अक्षर जोड़ दो।', 'Do players ka naam same hai. Surname ya initial jod do.'); return; }
      err.textContent = '';
      const g: ImpGame = { code: newCode(), names, cat, k, lang };
      started('imposter', { players: names.length, how, cat });
      if (how === 'link') { store(g.code, { me: 0, host: true, round: 1, rc: '' }); hostShare(root, g, lang); } else onePhone(root, g, lang, 1);
    } }),
    rules(lang)));
}

function rules(lang: Lang) {
  return h('details', { class: 'pg-rules' }, h('summary', { text: L(lang, 'How to play', 'कैसे खेलें', 'Kaise khelein') }),
    h('ol', {},
      h('li', { text: L(lang, 'Everyone gets the same secret word, except the imposter, who only gets a hint.', 'सबको एक ही गुप्त शब्द मिलता है, सिवाय इम्पोस्टर के, जिसे सिर्फ़ एक इशारा मिलता है।', 'Sabko ek hi secret word milta hai, siwaay imposter ke, jise sirf ek hint milta hai.') }),
      h('li', { text: L(lang, 'Go round the circle. Each person says one word linked to the secret word. Don’t make it too obvious!', 'गोल घेरे में बारी-बारी, हर कोई शब्द से जुड़ा एक शब्द बोले। बहुत आसान इशारा मत देना!', 'Circle mein baari-baari, har koi word se juda ek word bole. Bahut obvious mat karna!') }),
      h('li', { text: L(lang, 'Discuss, then everyone locks their vote on their own phone. The imposter guesses the word instead.', 'चर्चा करो, फिर सब अपने फ़ोन पर वोट लॉक करें। इम्पोस्टर वोट की जगह शब्द का अंदाज़ा लगाएगा।', 'Discuss karo, phir sab apne phone pe vote lock karein. Imposter vote ki jagah word guess karega.') }),
      h('li', { text: L(lang, 'The host reveals the imposter and the word. For the next round, the host reads out a round code.', 'एक साथ रिवील करो। ज़ोर से गिनो कितनों ने इम्पोस्टर पकड़ा, और इम्पोस्टर ने शब्द सही बताया या नहीं।', 'Ek saath reveal karo. Zor se gino kitno ne imposter pakda, aur imposter ne word sahi bataya ya nahi.') })));
}

function hostShare(root: HTMLElement, g: ImpGame, lang: Lang) {
  scrollTo({ top: 0 });
  const url = shareUrl(g);
  history.replaceState(null, '', url + '#imposter');
  const msg = `Join my Imposter game! Open the link and tap your name: ${url}`;
  const copied = h('span', { class: 'pg-tip', 'aria-live': 'polite' });
  root.replaceChildren(h('div', { class: 'pg-host' },
    h('p', { class: 'pg-big', text: 'Game ready! Send the link to the others' }),
    h('p', { text: g.names.slice(1).join(' · ') }),
    h('div', { class: 'pg-actions' },
      h('a', { class: 'pg-go wa', href: `https://wa.me/?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener', text: 'Send on WhatsApp' }),
      btn('Copy link', async () => { try { await navigator.clipboard.writeText(url); copied.textContent = 'Copied ✓'; } catch { copied.textContent = url; } })),
    copied,
    h('p', { class: 'pg-tip', text: `${g.names[0]}, you’re the host. Only your phone can reveal the imposter and start the next round. The same link works for every round.` }),
    btn('Start the game →', () => player(root, g, lang), 'pg-go')));
}

const imposterLine = (g: ImpGame, lang: Lang, imposters: number[]) =>
  `${L(lang, imposters.length > 1 ? 'Imposters' : 'Imposter', 'इम्पोस्टर', imposters.length > 1 ? 'Imposters' : 'Imposter')}: ${imposters.map((x) => g.names[x]).join(', ')}`;


/** Card that shows only while it is pressed and held; letting go covers it again. */
function holdCard(face: HTMLElement) {
  const cover = h('button', { type: 'button', class: 'pg-cover', 'aria-label': 'Press and hold to see your card' },
    h('span', { class: 'pg-hold-ico', 'aria-hidden': 'true', text: '👆' }), h('b', { text: 'Press and hold to see your card' }), h('small', { text: 'Let go to hide it' }));
  const box = h('div', { class: 'pg-secret-box' }, face, cover);
  const show = (e?: Event) => { e?.preventDefault(); box.classList.add('open'); };
  const hide = () => box.classList.remove('open');
  cover.addEventListener('pointerdown', (e) => { show(e); try { cover.setPointerCapture(e.pointerId); } catch {} });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) cover.addEventListener(ev, hide);
  cover.addEventListener('contextmenu', (e) => e.preventDefault());
  cover.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') show(e); });
  cover.addEventListener('keyup', hide);
  addEventListener('blur', hide);
  document.addEventListener('visibilitychange', hide);
  return box;
}

/* ---------- Each player's phone ---------- */
function player(root: HTMLElement, g: ImpGame, lang: Lang) {
  let s = load(g.code);
  const save = () => store(g.code, s);
  const goRound = (round: number, rc: string) => { s.round = round; s.rc = rc; s.vote = undefined; s.locked = false; save(); card(); scrollTo({ top: 0 }); };

  const choose = () => {
    // The host already has a seat, so players pick from everyone else.
    const grid = h('div', { class: 'pg-pick' }, ...g.names.map((n, i) => (i === 0 ? null : btn(n, () => { s.me = i; save(); card(); }, 'pg-opt'))));
    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-big', text: 'Tap your name' }),
      h('p', { class: 'pg-tip', text: `${g.names[0]} is hosting. Only tap your own name. Picking someone else’s spoils the game!` }),
      grid, rules(lang)));
  };

  const card = () => {
    const { cat, word, imposters, starter, choices } = roles(g, s.round, s.rc);
    const me = s.me, isImp = imposters.includes(me);
    const face = h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') },
      isImp ? h('p', { class: 'pg-big', text: '🤫 You are the IMPOSTER' }) : h('p', { class: 'muted', text: 'Your word' }),
      isImp ? h('p', { text: `Hint: ${pick(cat.hint, lang)}` }) : h('p', { class: 'pg-word', text: pick(word, lang) }),
      isImp && g.k > 1 ? h('p', { class: 'pg-tip', text: 'There is one more imposter.' }) : '');
    const box = holdCard(face);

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

    let extra: HTMLElement;
    if (s.host) {
      // Host-only: reveal, and start the next round with a code to read out.
      const out = h('div', { class: 'pg-reveal', hidden: true });
      const codeOut = h('div', { class: 'pg-code', hidden: true });
      extra = h('div', { class: 'pg-hostbox' },
        h('p', { class: 'pg-status', text: '👑 Host controls' }),
        h('div', { class: 'pg-actions' },
          btn('Reveal the imposter', () => {
            if (!confirm('Reveal the imposter? Do this only after everyone has locked their vote.')) return;
            out.hidden = false;
            out.replaceChildren(
              h('p', { class: 'pg-big', text: `${imposters.length > 1 ? 'Imposters' : 'Imposter'}: ${imposters.map((x) => g.names[x]).join(', ')}` }),
              h('p', { text: `The word was: ${pick(word, lang)}` }),
              h('p', { class: 'pg-tip', text: 'Read it out. Who caught them? Did the imposter guess the word?' }));
            finished('imposter', { round: s.round });
          }),
          btn('Start next round →', () => {
            if (!confirm(`Start round ${s.round + 1}?`)) return;
            const rc = makeRoundCode(g, s.round + 1);
            goRound(s.round + 1, rc);
          }, 'pg-go')),
        out, codeOut);
      if (s.round > 1) { codeOut.hidden = false; codeOut.replaceChildren(h('p', { text: `Round ${s.round} code — read it out:` }), h('p', { class: 'pg-code-num', text: s.rc })); }
    } else {
      // Players move on only with the code the host reads out.
      const rnd = h('input', { class: 'field pg-rnd', inputmode: 'numeric', maxlength: 2, value: String(s.round + 1), 'aria-label': 'Round number' }) as HTMLInputElement;
      const inp = h('input', { class: 'field', inputmode: 'numeric', maxlength: 4, placeholder: '4-digit code', 'aria-label': 'Round code' }) as HTMLInputElement;
      const msg = h('p', { class: 'pg-err', 'aria-live': 'polite' });
      const form = h('div', { class: 'pg-nextform', hidden: true },
        h('div', { class: 'pg-code-row' }, h('label', { text: 'Round' }), rnd, inp),
        btn('Go', () => {
          const r = parseInt(rnd.value, 10), c = inp.value.trim();
          if (!(r > s.round && r < 100)) { msg.textContent = `Round should be ${s.round + 1} or later.`; return; }
          if (!validRoundCode(g, r, c)) { msg.textContent = 'That code doesn’t match. Check the round number and code with the host.'; return; }
          goRound(r, c);
        }, 'pg-go'), msg);
      extra = h('div', { class: 'pg-next' },
        btn('Next round →', () => { form.hidden = false; inp.focus(); }, 'pg-btn ghost'),
        h('p', { class: 'pg-tip', text: 'Ask the host for the round code.' }), form);
    }

    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-status', text: `Round ${s.round} · ${g.names[me]}${s.host ? ' · Host' : ''}` }),
      box,
      h('p', { text: `${g.names[starter]} starts. Go clockwise.` }),
      vote,
      extra,
      s.host ? h('p', { class: 'pg-tip', text: 'Lost the link? ', }, h('button', { type: 'button', class: 'pg-link', text: 'Share it again', onclick: () => hostShare(root, g, lang) })) : btn('Not me? Change name', () => {
        if (!confirm('Change your name? Only do this if you tapped the wrong one.')) return;
        s.me = -1; s.vote = undefined; s.locked = false; save(); choose();
      }, 'pg-link')));
  };
  s.me >= 0 && s.me < g.names.length && (s.me !== 0 || s.host) ? card() : choose();
}

/* ---------- One phone passed around ---------- */
function onePhone(root: HTMLElement, g: ImpGame, lang: Lang, round: number) {
  const { cat, word, imposters, starter } = roles(g, round, round > 1 ? newCode() : '');
  let i = 0;
  const step = () => {
    if (i >= g.names.length) return vote();
    const isImp = imposters.includes(i), name = g.names[i];
    root.replaceChildren(h('div', { class: 'pg-pass' },
      h('p', { class: 'pg-status', text: `${L(lang, 'Round', 'राउंड', 'Round')} ${round}` }),
      h('p', { class: 'pg-big', text: `📱 ${L(lang, 'Pass the phone to', 'फ़ोन दो', 'Phone do')} ${name}` }),
      btn(`${L(lang, 'I’m', 'मैं हूँ', 'Main hoon')} ${name} →`, () => {
        root.replaceChildren(h('div', { class: 'pg-pass' },
          holdCard(h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') }, isImp
            ? h('p', { class: 'pg-big', text: '🤫 You are the IMPOSTER' })
            : h('p', { class: 'pg-word', text: pick(word, lang) }), isImp ? h('p', { text: `Hint: ${pick(cat.hint, lang)}` }) : '')),
          btn('Done, pass it on →', () => { i++; step(); }, 'pg-go')));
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
        btn(L(lang, 'Next round →', 'अगला राउंड →', 'Agla round →'), () => onePhone(root, g, lang, round + 1), 'pg-go')));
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
