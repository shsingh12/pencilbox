// Imposter: every phone works out the same roles from the game code, so no server is needed.
import { h, seg, started, finished, rng, shuffle, randInt, pick, LANGS, setLang, type Lang } from './core';
import { IMP_CATS } from './data';

const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);
const btn = (text: string, onclick: () => void, cls = 'pg-btn') => h('button', { type: 'button', class: cls, text, onclick });

export interface ImpGame { code: string; n: number; cat: string; k: number; lang: Lang }
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randInt(CODE_CHARS.length)]).join('');

export function encode(g: ImpGame) { return `${g.code}-${g.n}-${g.cat}-${g.k}-${g.lang}`; }
export function decode(s: string): ImpGame | null {
  const m = /^([A-Z0-9]{6})-(\d{1,2})-([a-z]+)-([12])-(en|hi|hg)$/.exec(s || '');
  if (!m) return null;
  const n = +m[2], k = +m[4];
  if (n < 3 || n > 12 || (m[3] !== 'mix' && !IMP_CATS[m[3]]) || k >= n) return null;
  return { code: m[1], n, cat: m[3], k, lang: m[5] as Lang };
}

/** Same answer on every phone for the same game and round. */
export function roles(g: ImpGame, round: number) {
  const r = rng(`${g.code}|${round}|${g.cat}|${g.n}|${g.k}`);
  const keys = Object.keys(IMP_CATS);
  const catKey = g.cat === 'mix' ? keys[Math.floor(r() * keys.length)] : g.cat;
  const cat = IMP_CATS[catKey];
  const word = cat.words[Math.floor(r() * cat.words.length)];
  const imposters = shuffle(Array.from({ length: g.n }, (_, i) => i), r).slice(0, g.k);
  const starter = Math.floor(r() * g.n);
  return { cat, word, imposters, starter };
}

function shareUrl(g: ImpGame) {
  const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('imp', encode(g));
  return u.toString();
}

/* ---------- Host: set up a game ---------- */
export function imposter(root: HTMLElement, lang: Lang, fromLink?: ImpGame) {
  if (fromLink) return player(root, fromLink, lang);
  let n = 5, cat = 'mix', how: 'link' | 'one' = 'link';
  const kWrap = h('div', { class: 'pg-field' });
  let k = 1;
  const drawK = () => { kWrap.replaceChildren(h('span', { text: L(lang, 'Imposters', 'इम्पोस्टर', 'Imposters') }), seg<number>(n >= 6 ? [{ v: 1, label: '1' }, { v: 2, label: '2' }] : [{ v: 1, label: '1' }], k = Math.min(k, n >= 6 ? 2 : 1), (v) => (k = v))); };
  drawK();
  const catOpts = [{ v: 'mix', label: L(lang, 'Mixed', 'मिला-जुला', 'Mixed') }, ...Object.entries(IMP_CATS).map(([v, c]) => ({ v, label: pick(c.name, lang) }))];
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'How many people?', 'कितने लोग?', 'Kitne log?') }),
      seg<number>([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((v) => ({ v, label: String(v) })), n, (v) => { n = v; drawK(); }, 'Players')),
    kWrap,
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Words from', 'शब्द किस बारे में', 'Words kis baare mein') }), seg<string>(catOpts, cat, (v) => (cat = v), 'Category')),
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'How will you play?', 'कैसे खेलोगे?', 'Kaise kheloge?') }),
      seg<'link' | 'one'>([{ v: 'link', label: L(lang, 'Everyone on their own phone', 'सब अपने-अपने फ़ोन पर', 'Sab apne phone pe') }, { v: 'one', label: L(lang, 'Pass one phone around', 'एक ही फ़ोन घुमाकर', 'Ek phone ghuma ke') }], how, (v) => (how = v), 'How')),
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Create game', 'खेल बनाओ', 'Game banao'), onclick: () => {
      const g: ImpGame = { code: newCode(), n, cat, k, lang };
      started('imposter', { players: n, how, cat });
      how === 'link' ? hostShare(root, g, lang) : onePhone(root, g, lang, 1);
    } }),
    rules(lang)));
}

function rules(lang: Lang) {
  return h('details', { class: 'pg-rules' }, h('summary', { text: L(lang, 'How to play', 'कैसे खेलें', 'Kaise khelein') }),
    h('ol', {},
      h('li', { text: L(lang, 'Everyone gets the same secret word, except the imposter, who only gets a hint.', 'सबको एक ही गुप्त शब्द मिलता है, सिवाय इम्पोस्टर के, जिसे सिर्फ़ एक इशारा मिलता है।', 'Sabko ek hi secret word milta hai, siwaay imposter ke, jise sirf ek hint milta hai.') }),
      h('li', { text: L(lang, 'Go round the circle. Each person says one word linked to the secret word. Don’t make it too obvious!', 'गोल घेरे में बारी-बारी, हर कोई शब्द से जुड़ा एक शब्द बोले। बहुत आसान इशारा मत देना!', 'Circle mein baari-baari, har koi word se juda ek word bole. Bahut obvious mat karna!') }),
      h('li', { text: L(lang, 'After two rounds, discuss and vote on who the imposter is.', 'दो राउंड के बाद चर्चा करो और वोट करो कि इम्पोस्टर कौन है।', 'Do round ke baad discuss karo aur vote karo ki imposter kaun hai.') }),
      h('li', { text: L(lang, 'Caught? The imposter still wins if they guess the word.', 'पकड़ा गया? अगर इम्पोस्टर शब्द बता दे तो फिर भी वो जीतता है।', 'Pakda gaya? Agar imposter word guess kar le toh phir bhi woh jeetta hai.') })));
}

function hostShare(root: HTMLElement, g: ImpGame, lang: Lang) {
  const url = shareUrl(g);
  const msg = `${L(lang, 'Join my Imposter game! Open this link and pick your number:', 'मेरे इम्पोस्टर गेम में आओ! लिंक खोलो और अपना नंबर चुनो:', 'Mere Imposter game mein aao! Link kholo aur apna number chuno:')} ${url}`;
  const copied = h('span', { class: 'pg-tip', 'aria-live': 'polite' });
  root.replaceChildren(h('div', { class: 'pg-host' },
    h('p', { class: 'pg-big', text: `${L(lang, 'Game code', 'गेम कोड', 'Game code')}: ${g.code}` }),
    h('p', { text: L(lang, `Send this link to all ${g.n} players. Decide the numbers first, e.g. go clockwise from the host (host is 1).`, `ये लिंक सभी ${g.n} खिलाड़ियों को भेजो। पहले नंबर तय कर लो, जैसे होस्ट 1 और फिर घड़ी की दिशा में।`, `Ye link sabhi ${g.n} players ko bhejo. Pehle number tay kar lo, jaise host 1 aur phir clockwise.`) }),
    h('div', { class: 'pg-actions' },
      h('a', { class: 'pg-go wa', href: `https://wa.me/?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener', text: L(lang, 'Send on WhatsApp', 'WhatsApp पर भेजो', 'WhatsApp pe bhejo') }),
      btn(L(lang, 'Copy link', 'लिंक कॉपी करो', 'Link copy karo'), async () => { try { await navigator.clipboard.writeText(url); copied.textContent = L(lang, 'Copied ✓', 'कॉपी हो गया ✓', 'Copy ho gaya ✓'); } catch { copied.textContent = url; } })),
    copied,
    h('p', { class: 'pg-tip', text: L(lang, 'Nobody’s word is sent anywhere. Each phone works it out from the code.', 'किसी का शब्द कहीं नहीं भेजा जाता। हर फ़ोन कोड से ख़ुद निकाल लेता है।', 'Kisi ka word kahin nahi bheja jaata. Har phone code se khud nikaal leta hai.') }),
    btn(L(lang, 'Open my card →', 'मेरा कार्ड खोलो →', 'Mera card kholo →'), () => player(root, g, lang), 'pg-go')));
}

/* ---------- Each player's phone ---------- */
function player(root: HTMLElement, g: ImpGame, lang: Lang) {
  const store = `pb-imp-${g.code}`;
  let saved: { me?: number; round?: number } = {};
  try { saved = JSON.parse(sessionStorage.getItem(store) || '{}'); } catch {}
  let me = saved.me ?? -1, round = saved.round ?? 1;
  const save = () => { try { sessionStorage.setItem(store, JSON.stringify({ me, round })); } catch {} };

  const choose = () => {
    const grid = h('div', { class: 'pg-nums' }, ...Array.from({ length: g.n }, (_, i) => btn(String(i + 1), () => { me = i; save(); card(); }, 'pg-num')));
    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-big', text: L(lang, 'Which player are you?', 'आप कौन से खिलाड़ी हो?', 'Aap kaunse player ho?') }),
      h('p', { class: 'pg-tip', text: L(lang, 'Pick only your own number. Peeking spoils the fun!', 'सिर्फ़ अपना नंबर चुनो। झाँकने से मज़ा ख़राब होगा!', 'Sirf apna number chuno. Jhaankne se mazaa kharaab hoga!') }), grid,
      h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'My language', 'मेरी भाषा', 'Meri language') }), seg<Lang>(LANGS.map((x) => ({ v: x.id, label: x.label })), lang, (v) => { lang = v; setLang(v); choose(); })),
      rules(lang)));
  };

  const card = () => {
    const { cat, word, imposters, starter } = roles(g, round);
    const isImp = imposters.includes(me);
    const face = h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') },
      isImp ? h('p', { class: 'pg-big', text: L(lang, '🤫 You are the IMPOSTER', '🤫 आप इम्पोस्टर हो', '🤫 Aap IMPOSTER ho') }) : h('p', { class: 'muted', text: L(lang, 'Your word', 'आपका शब्द', 'Aapka word') }),
      isImp ? h('p', { text: `${L(lang, 'Hint', 'इशारा', 'Hint')}: ${pick(cat.hint, lang)}` }) : h('p', { class: 'pg-word', text: pick(word, lang) }),
      isImp && g.k > 1 ? h('p', { class: 'pg-tip', text: L(lang, 'There is one more imposter.', 'एक और इम्पोस्टर है।', 'Ek aur imposter hai.') }) : '');
    const cover = h('button', { type: 'button', class: 'pg-cover', 'aria-pressed': 'false' },
      h('b', { text: L(lang, 'Tap to see your card', 'अपना कार्ड देखने के लिए टैप करो', 'Apna card dekhne ke liye tap karo') }),
      h('small', { text: L(lang, 'Hide it before passing your phone', 'फ़ोन किसी को देने से पहले छुपा लेना', 'Phone kisi ko dene se pehle chhupa lena') }));
    const box = h('div', { class: 'pg-secret-box' }, face, cover);
    cover.onclick = () => { const on = cover.getAttribute('aria-pressed') !== 'true'; cover.setAttribute('aria-pressed', String(on)); box.classList.toggle('open', on); };
    face.onclick = () => { cover.setAttribute('aria-pressed', 'false'); box.classList.remove('open'); };
    const revealOut = h('div', { class: 'pg-reveal', hidden: true });
    root.replaceChildren(h('div', { class: 'pg-host' },
      h('p', { class: 'pg-status', text: `${L(lang, 'Round', 'राउंड', 'Round')} ${round} · ${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${me + 1} · ${L(lang, 'Code', 'कोड', 'Code')} ${g.code}` }),
      box,
      h('p', { text: `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${starter + 1} ${L(lang, 'starts. Go clockwise.', 'से शुरू करो, घड़ी की दिशा में।', 'se shuru karo, clockwise.')}` }),
      h('div', { class: 'pg-actions' },
        btn(L(lang, 'Reveal the imposter', 'इम्पोस्टर दिखाओ', 'Imposter dikhao'), () => {
          if (!confirm(L(lang, 'Show who the imposter was? Do this only after voting.', 'इम्पोस्टर दिखाएँ? ये वोटिंग के बाद ही करना।', 'Imposter dikhayein? Ye voting ke baad hi karna.'))) return;
          revealOut.hidden = false;
          revealOut.replaceChildren(h('p', { class: 'pg-big', text: `${L(lang, 'Imposter', 'इम्पोस्टर', 'Imposter')}: ${imposters.map((x) => `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${x + 1}`).join(', ')}` }), h('p', { text: `${L(lang, 'The word was', 'शब्द था', 'Word tha')}: ${pick(word, lang)}` }));
          finished('imposter', { round });
        }, 'pg-btn'),
        btn(L(lang, 'Next round →', 'अगला राउंड →', 'Agla round →'), () => { round++; save(); card(); }, 'pg-go')),
      revealOut,
      h('p', { class: 'pg-tip', text: L(lang, 'Everyone should be on the same round number. If someone is behind, they tap Next round too.', 'सब एक ही राउंड नंबर पर हों। कोई पीछे है तो वो भी अगला राउंड दबाए।', 'Sab ek hi round number pe hon. Koi peeche hai toh woh bhi Next round dabaye.') }),
      btn(L(lang, 'Change my number', 'मेरा नंबर बदलो', 'Mera number badlo'), () => { me = -1; save(); choose(); }, 'pg-btn ghost')));
  };
  me >= 0 && me < g.n ? card() : choose();
}

/* ---------- One phone passed around ---------- */
function onePhone(root: HTMLElement, g: ImpGame, lang: Lang, round: number) {
  const { cat, word, imposters, starter } = roles(g, round);
  let i = 0;
  const step = () => {
    if (i >= g.n) {
      root.replaceChildren(h('div', { class: 'pg-host' },
        h('p', { class: 'pg-big', text: L(lang, 'Everyone has seen their card 👀', 'सबने अपना कार्ड देख लिया 👀', 'Sabne apna card dekh liya 👀') }),
        h('p', { text: `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${starter + 1} ${L(lang, 'starts. Go clockwise.', 'से शुरू करो, घड़ी की दिशा में।', 'se shuru karo, clockwise.')}` }),
        h('div', { class: 'pg-actions' },
          btn(L(lang, 'Reveal the imposter', 'इम्पोस्टर दिखाओ', 'Imposter dikhao'), () => {
            root.querySelector('.pg-reveal')?.remove();
            root.querySelector('.pg-host')!.append(h('div', { class: 'pg-reveal' }, h('p', { class: 'pg-big', text: `${L(lang, 'Imposter', 'इम्पोस्टर', 'Imposter')}: ${imposters.map((x) => `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${x + 1}`).join(', ')}` }), h('p', { text: `${L(lang, 'The word was', 'शब्द था', 'Word tha')}: ${pick(word, lang)}` })));
            finished('imposter', { round });
          }),
          btn(L(lang, 'Next round →', 'अगला राउंड →', 'Agla round →'), () => onePhone(root, g, lang, round + 1), 'pg-go'))));
      return;
    }
    const isImp = imposters.includes(i);
    root.replaceChildren(h('div', { class: 'pg-pass' },
      h('p', { class: 'pg-status', text: `${L(lang, 'Round', 'राउंड', 'Round')} ${round}` }),
      h('p', { class: 'pg-big', text: `📱 ${L(lang, 'Pass to Player', 'फ़ोन दो खिलाड़ी', 'Phone do Player')} ${i + 1}` }),
      btn(L(lang, 'Show my card', 'मेरा कार्ड दिखाओ', 'Mera card dikhao'), () => {
        root.replaceChildren(h('div', { class: 'pg-pass' },
          h('div', { class: 'pg-secret' + (isImp ? ' imp' : '') }, isImp
            ? h('p', { class: 'pg-big', text: L(lang, '🤫 You are the IMPOSTER', '🤫 आप इम्पोस्टर हो', '🤫 Aap IMPOSTER ho') })
            : h('p', { class: 'pg-word', text: pick(word, lang) }), isImp ? h('p', { text: `${L(lang, 'Hint', 'इशारा', 'Hint')}: ${pick(cat.hint, lang)}` }) : ''),
          btn(L(lang, 'Hide & pass on →', 'छुपाओ और आगे दो →', 'Chhupao aur aage do →'), () => { i++; step(); }, 'pg-go')));
      }, 'pg-go')));
  };
  step();
}
