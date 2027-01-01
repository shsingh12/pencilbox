// Imposter: every phone works out the same roles from the game link, so no server is needed.
// Phones can't talk to each other, so each person locks their own vote and reveals on their own phone.
import { h, seg, started, finished, rng, shuffle, randInt, pick, type Lang } from './core';
import { IMP_CATS } from './data';

const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);
const btn = (text: string, onclick: () => void, cls = 'pg-btn') => h('button', { type: 'button', class: cls, text, onclick });

export interface ImpGame { code: string; names: string[]; cat: string; k: number; lang: Lang }
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randInt(CODE_CHARS.length)]).join('');
const clean = (s: string) => s.replace(/[|\n\r]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20);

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

/** Same answer on every phone for the same game and round. */
export function roles(g: ImpGame, round: number) {
  const n = g.names.length;
  const r = rng(`${g.code}|${round}|${g.cat}|${g.names.join('|')}|${g.k}`);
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
      const g: ImpGame = { code: newCode(), names, cat, k, lang };
      started('imposter', { players: names.length, how, cat });
      how === 'link' ? hostShare(root, g, lang) : onePhone(root, g, lang, 1);
    } }),
    rules(lang)));
}

function rules(lang: Lang) {
  return h('details', { class: 'pg-rules' }, h('summary', { text: L(lang, 'How to play', 'कैसे खेलें', 'Kaise khelein') }),
    h('ol', {},
      h('li', { text: L(lang, 'Everyone gets the same secret word, except the imposter, who only gets a hint.', 'सबको एक ही गुप्त शब्द मिलता है, सिवाय इम्पोस्टर के, जिसे सिर्फ़ एक इशारा मिलता है।', 'Sabko ek hi secret word milta hai, siwaay imposter ke, jise sirf ek hint milta hai.') }),
      h('li', { text: L(lang, 'Go round the circle. Each person says one word linked to the secret word. Don’t make it too obvious!', 'गोल घेरे में बारी-बारी, हर कोई शब्द से जुड़ा एक शब्द बोले। बहुत आसान इशारा मत देना!', 'Circle mein baari-baari, har koi word se juda ek word bole. Bahut obvious mat karna!') }),
      h('li', { text: L(lang, 'Discuss, then everyone locks their vote on their own phone. The imposter guesses the word instead.', 'चर्चा करो, फिर सब अपने फ़ोन पर वोट लॉक करें। इम्पोस्टर वोट की जगह शब्द का अंदाज़ा लगाएगा।', 'Discuss karo, phir sab apne phone pe vote lock karein. Imposter vote ki jagah word guess karega.') }),
      h('li', { text: L(lang, 'Reveal together. Count out loud how many caught the imposter, and whether the imposter guessed the word.', 'एक साथ रिवील करो। ज़ोर से गिनो कितनों ने इम्पोस्टर पकड़ा, और इम्पोस्टर ने शब्द सही बताया या नहीं।', 'Ek saath reveal karo. Zor se gino kitno ne imposter pakda, aur imposter ne word sahi bataya ya nahi.') })));
}

function hostShare(root: HTMLElement, g: ImpGame, lang: Lang) {
  scrollTo({ top: 0 });
  const url = shareUrl(g);
  const msg = `${L(lang, 'Join my Imposter game! Open the link and tap your name:', 'मेरे इम्पोस्टर गेम में आओ! लिंक खोलो और अपना नाम चुनो:', 'Mere Imposter game mein aao! Link kholo aur apna naam chuno:')} ${url}`;
  const copied = h('span', { class: 'pg-tip', 'aria-live': 'polite' });
  root.replaceChildren(h('div', { class: 'pg-host' },
    h('p', { class: 'pg-big', text: L(lang, 'Game ready! Share the link', 'खेल तैयार! लिंक भेजो', 'Game ready! Link bhejo') }),
    h('p', { text: g.names.join(' · ') }),
    h('div', { class: 'pg-actions' },
      h('a', { class: 'pg-go wa', href: `https://wa.me/?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener', text: L(lang, 'Send on WhatsApp', 'WhatsApp पर भेजो', 'WhatsApp pe bhejo') }),
      btn(L(lang, 'Copy link', 'लिंक कॉपी करो', 'Link copy karo'), async () => { try { await navigator.clipboard.writeText(url); copied.textContent = L(lang, 'Copied ✓', 'कॉपी हो गया ✓', 'Copy ho gaya ✓'); } catch { copied.textContent = url; } })),
    copied,
    h('p', { class: 'pg-tip', text: L(lang, 'Nobody’s word is sent anywhere. Each phone works it out from the link.', 'किसी का शब्द कहीं नहीं भेजा जाता। हर फ़ोन लिंक से ख़ुद निकाल लेता है।', 'Kisi ka word kahin nahi bheja jaata. Har phone link se khud nikaal leta hai.') }),
    btn(L(lang, 'Open my card →', 'मेरा कार्ड खोलो →', 'Mera card kholo →'), () => player(root, g, lang), 'pg-go')));
}

const imposterLine = (g: ImpGame, lang: Lang, imposters: number[]) =>
  `${L(lang, imposters.length > 1 ? 'Imposters' : 'Imposter', 'इम्पोस्टर', imposters.length > 1 ? 'Imposters' : 'Imposter')}: ${imposters.map((x) => g.names[x]).join(', ')}`;

/* ---------- Each player's phone ---------- */
function player(root: HTMLElement, g: ImpGame, lang: Lang) {
  const store = `pb-imp-${g.code}`;
  type Saved = { me: number; round: number; vote?: number; locked?: boolean; revealed?: boolean };
  let s: Saved = { me: -1, round: 1 };
  try { s = { ...s, ...JSON.parse(localStorage.getItem(store) || '{}') }; } catch {}
  const save = () => { try { localStorage.setItem(store, JSON.stringify(s)); } catch {} };

  const choose = () => {
    const grid = h('div', { class: 'pg-pick' }, ...g.names.map((n, i) => btn(n, () => { s = { me: i, round: s.round }; save(); card(); }, 'pg-opt')));
    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-big', text: L(lang, 'Tap your name', 'अपना नाम चुनो', 'Apna naam chuno') }),
      h('p', { class: 'pg-tip', text: L(lang, 'Only your own name. Picking someone else’s spoils the game!', 'सिर्फ़ अपना नाम। किसी और का चुनोगे तो खेल ख़राब होगा!', 'Sirf apna naam. Kisi aur ka chunoge toh game kharaab hoga!') }),
      grid, rules(lang)));
  };

  const card = () => {
    const { cat, word, imposters, starter, choices } = roles(g, s.round);
    const me = s.me, isImp = imposters.includes(me);
    const face = h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') },
      isImp ? h('p', { class: 'pg-big', text: L(lang, '🤫 You are the IMPOSTER', '🤫 आप इम्पोस्टर हो', '🤫 Aap IMPOSTER ho') }) : h('p', { class: 'muted', text: L(lang, 'Your word', 'आपका शब्द', 'Aapka word') }),
      isImp ? h('p', { text: `${L(lang, 'Hint', 'इशारा', 'Hint')}: ${pick(cat.hint, lang)}` }) : h('p', { class: 'pg-word', text: pick(word, lang) }),
      isImp && g.k > 1 ? h('p', { class: 'pg-tip', text: L(lang, 'There is one more imposter.', 'एक और इम्पोस्टर है।', 'Ek aur imposter hai.') }) : '');
    const cover = h('button', { type: 'button', class: 'pg-cover' },
      h('b', { text: L(lang, 'Tap to see your card', 'अपना कार्ड देखने के लिए टैप करो', 'Apna card dekhne ke liye tap karo') }),
      h('small', { text: L(lang, 'Tap the card again to hide it', 'छुपाने के लिए कार्ड पर फिर टैप करो', 'Chhupane ke liye card pe phir tap karo') }));
    const box = h('div', { class: 'pg-secret-box' }, face, cover);
    cover.onclick = () => box.classList.add('open');
    face.onclick = () => box.classList.remove('open');

    // Voting: everyone but the imposter picks a name; the imposter guesses the word.
    const vote = h('div', { class: 'pg-vote' });
    const drawVote = () => {
      if (s.revealed) {
        const caught = !isImp && s.vote !== undefined && imposters.includes(s.vote);
        const guessedRight = isImp && s.vote !== undefined && choices[s.vote] === word;
        vote.replaceChildren(h('div', { class: 'pg-reveal' },
          h('p', { class: 'pg-big', text: isImp ? (guessedRight ? L(lang, '🎉 You guessed the word!', '🎉 आपने शब्द सही बताया!', '🎉 Aapne word sahi bataya!') : L(lang, '😅 Wrong word', '😅 शब्द ग़लत', '😅 Word galat'))
            : (caught ? L(lang, '✅ You caught the imposter!', '✅ आपने इम्पोस्टर पकड़ लिया!', '✅ Aapne imposter pakad liya!') : L(lang, '❌ Not the imposter', '❌ ये इम्पोस्टर नहीं था', '❌ Ye imposter nahi tha')) }),
          h('p', { text: imposterLine(g, lang, imposters) }),
          h('p', { text: `${L(lang, 'The word was', 'शब्द था', 'Word tha')}: ${pick(word, lang)}` })));
        nextBtn.className = 'pg-go';
        return;
      }
      if (s.locked && s.vote !== undefined) {
        const chosen = isImp ? pick(choices[s.vote], lang) : g.names[s.vote];
        vote.replaceChildren(
          h('p', { class: 'pg-status', text: `🔒 ${L(lang, 'Locked', 'लॉक हो गया', 'Lock ho gaya')}: ${chosen}` }),
          h('p', { class: 'pg-tip', text: L(lang, 'Wait till everyone has locked, then reveal together.', 'सबके लॉक करने तक रुको, फिर एक साथ रिवील करो।', 'Sabke lock karne tak ruko, phir ek saath reveal karo.') }),
          btn(L(lang, 'Reveal', 'रिवील करो', 'Reveal karo'), () => { s.revealed = true; save(); drawVote(); finished('imposter', { round: s.round }); }, 'pg-go'));
        return;
      }
      const opts = isImp ? choices.map((c, i) => ({ i, label: pick(c, lang) })) : g.names.map((n, i) => ({ i, label: n })).filter((x) => x.i !== me);
      const lockBtn = btn(L(lang, 'Lock my vote', 'मेरा वोट लॉक करो', 'Mera vote lock karo'), () => { if (s.vote === undefined) return; s.locked = true; save(); drawVote(); }, 'pg-go') as HTMLButtonElement;
      lockBtn.disabled = s.vote === undefined;
      const chips = h('div', { class: 'pg-pick' }, ...opts.map((o) => {
        const b = btn(o.label, () => { s.vote = o.i; save(); chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); lockBtn.disabled = false; }, 'pg-opt');
        b.setAttribute('aria-pressed', String(s.vote === o.i)); return b;
      }));
      vote.replaceChildren(
        h('p', { class: 'pg-big', text: isImp ? L(lang, 'Guess the secret word', 'गुप्त शब्द का अंदाज़ा लगाओ', 'Secret word guess karo') : L(lang, 'Who is the imposter?', 'इम्पोस्टर कौन है?', 'Imposter kaun hai?') }),
        h('p', { class: 'pg-tip', text: L(lang, 'Vote after the discussion. Once locked, it can’t be changed.', 'चर्चा के बाद वोट करो। लॉक करने के बाद बदल नहीं सकते।', 'Discussion ke baad vote karo. Lock karne ke baad badal nahi sakte.') }),
        chips, lockBtn);
    };
    const nextBtn = btn(L(lang, 'Next round →', 'अगला राउंड →', 'Agla round →'), () => { s = { me: s.me, round: s.round + 1 }; save(); card(); scrollTo({ top: 0 }); }, 'pg-btn ghost');
    drawVote();

    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-status', text: `${L(lang, 'Round', 'राउंड', 'Round')} ${s.round} · ${g.names[me]}` }),
      box,
      h('p', { text: `${g.names[starter]} ${L(lang, 'starts. Go clockwise.', 'से शुरू करो, घड़ी की दिशा में।', 'se shuru karo, clockwise.')}` }),
      vote,
      h('div', { class: 'pg-actions' }, nextBtn),
      h('p', { class: 'pg-tip', text: L(lang, 'Everyone should be on the same round number.', 'सब एक ही राउंड नंबर पर हों।', 'Sab ek hi round number pe hon.') }),
      btn(L(lang, 'Not me? Change name', 'मैं नहीं? नाम बदलो', 'Main nahi? Naam badlo'), () => {
        if (!confirm(L(lang, 'Change your name? Only do this if you tapped the wrong one.', 'नाम बदलें? सिर्फ़ तब जब ग़लत नाम चुना हो।', 'Naam badlein? Sirf tab jab galat naam chuna ho.'))) return;
        s = { me: -1, round: s.round }; save(); choose();
      }, 'pg-link')));
  };
  s.me >= 0 && s.me < g.names.length ? card() : choose();
}

/* ---------- One phone passed around ---------- */
function onePhone(root: HTMLElement, g: ImpGame, lang: Lang, round: number) {
  const { cat, word, imposters, starter } = roles(g, round);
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
