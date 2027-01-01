// Talking games: would you rather, word guess.
import { h, started, finished, shuffle, pick, type Lang } from './core';
import { WYR, GUESS } from './data';

const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);
const btn = (text: string, onclick: () => void, cls = 'pg-btn') => h('button', { type: 'button', class: cls, text, onclick });

/* ============ Would you rather ============ */
export function wouldyourather(root: HTMLElement, lang: Lang) {
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('p', { class: 'pg-tip', text: L(lang, 'Read it out. Everyone picks, then says why. Works for 2 to 20 people.', 'ज़ोर से पढ़ो। सब चुनें और बताएँ क्यों। 2 से 20 लोगों के लिए।', 'Zor se padho. Sab chunein aur batayein kyun. 2 se 20 logon ke liye.') }),
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Start', 'शुरू करो', 'Start karo'), onclick: () => start() })));
  const start = () => {
    started('would-you-rather', { lang });
    const deck = shuffle(WYR); let i = 0;
    const count = h('p', { class: 'pg-status' });
    const a = h('button', { type: 'button', class: 'pg-wyr a' }), b = h('button', { type: 'button', class: 'pg-wyr b' });
    const next = btn(L(lang, 'Next question →', 'अगला सवाल →', 'Agla sawaal →'), () => { i++; draw(); }, 'pg-go');
    const choose = (el: HTMLElement, other: HTMLElement) => { el.classList.add('chosen'); other.classList.remove('chosen'); };
    a.onclick = () => choose(a, b); b.onclick = () => choose(b, a);
    const draw = () => {
      if (i >= deck.length) { finished('would-you-rather', { n: deck.length }); root.replaceChildren(h('div', { class: 'pg-end' }, h('p', { text: L(lang, 'That’s all of them! 🎉', 'सारे सवाल ख़त्म! 🎉', 'Saare sawaal khatam! 🎉') }), btn(L(lang, 'Play again', 'फिर से खेलो', 'Phir se khelo'), () => wouldyourather(root, lang), 'pg-go'))); return; }
      const [x, y] = deck[i];
      count.textContent = `${i + 1} / ${deck.length} · ${L(lang, 'Would you rather…', 'आप क्या करना पसंद करेंगे…', 'Aap kya karna pasand karoge…')}`;
      a.textContent = pick(x, lang); b.textContent = pick(y, lang); a.classList.remove('chosen'); b.classList.remove('chosen');
    };
    root.replaceChildren(count, h('div', { class: 'pg-wyr-pair' }, a, h('span', { class: 'pg-or', text: L(lang, 'or', 'या', 'ya') }), b), h('div', { class: 'pg-actions' }, next, btn(L(lang, 'Change', 'बदलो', 'Badlo'), () => wouldyourather(root, lang), 'pg-btn ghost')));
    draw();
  };
}

/* ============ Word guess ============ */
export function wordguess(root: HTMLElement, lang: Lang) {
  const set: 'en' | 'hg' = lang === 'en' ? 'en' : 'hg';
  started('word-guess', { set });
  let streak = 0;
  const round = () => {
    const cats = GUESS[set], cat = cats[Math.floor(Math.random() * cats.length)];
    const word = cat.words[Math.floor(Math.random() * cat.words.length)];
    const guessed = new Set<string>(); let lives = 6, over = false;
    const st = h('p', { class: 'pg-status' }), slots = h('div', { class: 'pg-slots', 'aria-live': 'polite' }), hearts = h('p', { class: 'pg-hearts' });
    const keys = h('div', { class: 'pg-keys' });
    const keyEls: Record<string, HTMLButtonElement> = {};
    for (const ch of 'QWERTYUIOPASDFGHJKLZXCVBNM') { const k = h('button', { type: 'button', text: ch, onclick: () => guess(ch) }) as HTMLButtonElement; keyEls[ch] = k; keys.append(k); }
    const draw = () => {
      slots.replaceChildren(...[...word].map((c) => h('span', { class: guessed.has(c) || over ? 'on' : '', text: guessed.has(c) || over ? c : '' })));
      hearts.textContent = '❤️'.repeat(lives) + '🤍'.repeat(6 - lives);
      const won = [...word].every((c) => guessed.has(c));
      if (won || !lives) {
        over = true; streak = won ? streak + 1 : 0; finished('word-guess', { won: won ? 1 : 0 });
        st.textContent = won ? `${L(lang, 'You got it! 🎉 Streak', 'सही! 🎉 लगातार', 'Sahi! 🎉 Streak')}: ${streak}` : `${L(lang, 'The word was', 'शब्द था', 'Word tha')} ${word}`;
        slots.replaceChildren(...[...word].map((c) => h('span', { class: guessed.has(c) ? 'on' : 'miss', text: c })));
        Object.values(keyEls).forEach((k) => (k.disabled = true));
      } else st.textContent = `${L(lang, 'Category', 'श्रेणी', 'Category')}: ${cat.cat}`;
    };
    const guess = (ch: string) => {
      if (over || guessed.has(ch)) return; guessed.add(ch); keyEls[ch].disabled = true;
      keyEls[ch].classList.add(word.includes(ch) ? 'hit' : 'miss'); if (!word.includes(ch)) lives--; draw();
    };
    root.replaceChildren(
      set === 'hg' && lang === 'hi' ? h('p', { class: 'pg-tip', text: 'हिंदी शब्द रोमन अक्षरों में हैं (जैसे SAMOSA)।' }) : '',
      st, slots, hearts, keys,
      h('div', { class: 'pg-actions' }, btn(L(lang, 'New word', 'नया शब्द', 'Naya word'), round, 'pg-go')));
    draw();
  };
  round();
}
