// Talking games: would you rather, couple / family quiz, word guess.
import { h, seg, started, finished, shuffle, pick, type Lang } from './core';
import { WYR, QUIZ, GUESS } from './data';

const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);
type Crowd = 'family' | 'couple';
const crowdSeg = (lang: Lang, cur: Crowd, on: (v: Crowd) => void) =>
  seg<Crowd>([{ v: 'family', label: L(lang, 'Family & friends', 'परिवार और दोस्त', 'Family & friends') }, { v: 'couple', label: L(lang, 'Couples', 'कपल्स', 'Couples') }], cur, on, 'Who is playing');
const btn = (text: string, onclick: () => void, cls = 'pg-btn') => h('button', { type: 'button', class: cls, text, onclick });

/* ============ Would you rather ============ */
export function wouldyourather(root: HTMLElement, lang: Lang) {
  let crowd: Crowd = 'family';
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Who’s playing?', 'कौन खेल रहा है?', 'Kaun khel raha hai?') }), crowdSeg(lang, crowd, (v) => (crowd = v))),
    h('p', { class: 'pg-tip', text: L(lang, 'Read it out. Everyone picks, then says why. Works for 2 to 20 people.', 'ज़ोर से पढ़ो। सब चुनें और बताएँ क्यों। 2 से 20 लोगों के लिए।', 'Zor se padho. Sab chunein aur batayein kyun. 2 se 20 logon ke liye.') }),
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Start', 'शुरू करो', 'Start karo'), onclick: () => start() })));
  const start = () => {
    started('would-you-rather', { crowd, lang });
    const deck = shuffle(WYR[crowd]); let i = 0;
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

/* ============ Couple / family quiz ============ */
export function couplequiz(root: HTMLElement, lang: Lang) {
  let crowd: Crowd = 'couple';
  const n1 = h('input', { class: 'field', maxlength: 20, placeholder: L(lang, 'Player 1 name', 'पहले खिलाड़ी का नाम', 'Player 1 ka naam'), 'aria-label': 'Player 1 name' }) as HTMLInputElement;
  const n2 = h('input', { class: 'field', maxlength: 20, placeholder: L(lang, 'Player 2 name', 'दूसरे खिलाड़ी का नाम', 'Player 2 ka naam'), 'aria-label': 'Player 2 name' }) as HTMLInputElement;
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Mode', 'मोड', 'Mode') }), crowdSeg(lang, crowd, (v) => (crowd = v))),
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Names', 'नाम', 'Naam') }), h('div', { class: 'pg-names' }, n1, n2)),
    h('p', { class: 'pg-tip', text: L(lang, 'One phone. One of you answers about yourself in secret, the other guesses. 10 questions, turns swap.', 'एक फ़ोन। एक अपने बारे में छुपकर जवाब देगा, दूसरा अंदाज़ा लगाएगा। 10 सवाल, बारी बदलती रहेगी।', 'Ek phone. Ek apne baare mein chupke se jawab dega, doosra guess karega. 10 sawaal, baari badalti rahegi.') }),
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Start', 'शुरू करो', 'Start karo'), onclick: () => start() })));
  const start = () => {
    const names = [n1.value.trim() || L(lang, 'Player 1', 'खिलाड़ी 1', 'Player 1'), n2.value.trim() || L(lang, 'Player 2', 'खिलाड़ी 2', 'Player 2')];
    started('couple-quiz', { crowd, lang });
    const qs = shuffle(QUIZ[crowd]).slice(0, 10); let i = 0, secret = -1; const score = [0, 0];
    const stage = h('div', { class: 'pg-quiz' });
    const who = () => ({ ans: i % 2, gue: 1 - (i % 2) });
    const pass = (name: string, then: () => void) => stage.replaceChildren(h('div', { class: 'pg-pass' },
      h('p', { class: 'pg-big', text: `📱 ${L(lang, 'Pass the phone to', 'फ़ोन दो', 'Phone do')} ${name}` }),
      btn(`${L(lang, 'I’m', 'मैं हूँ', 'Main hoon')} ${name} →`, then, 'pg-go')));
    const ask = (mode: 'ans' | 'gue') => {
      const q = qs[i], { ans, gue } = who();
      const head = mode === 'ans' ? `${names[ans]}: ${L(lang, 'answer about yourself', 'अपने बारे में बताओ', 'apne baare mein batao')}` : `${names[gue]}: ${L(lang, 'what did', 'क्या चुना होगा', 'kya chuna hoga')} ${names[ans]} ${L(lang, 'pick?', '', '?')}`;
      const opts = q.o.map((o, k) => h('button', { type: 'button', class: 'pg-opt', text: pick(o, lang), onclick: () => {
        if (mode === 'ans') { secret = k; pass(names[gue], () => ask('gue')); }
        else reveal(k);
      } }));
      stage.replaceChildren(h('p', { class: 'pg-status', text: `${i + 1} / ${qs.length} · ${head}` }), h('p', { class: 'pg-q', text: pick(q.q, lang) }), h('div', { class: 'pg-opts' }, ...opts));
    };
    const reveal = (g: number) => {
      const q = qs[i], { ans, gue } = who(), ok = g === secret; if (ok) score[gue]++;
      stage.replaceChildren(h('div', { class: 'pg-pass' },
        h('p', { class: 'pg-big', text: ok ? L(lang, '✅ Spot on!', '✅ बिल्कुल सही!', '✅ Ekdum sahi!') : L(lang, '❌ Not quite', '❌ ग़लत', '❌ Galat') }),
        h('p', { text: `${names[ans]}: ${pick(q.o[secret], lang)}` }),
        !ok ? h('p', { class: 'muted', text: `${names[gue]}: ${pick(q.o[g], lang)}` }) : null,
        h('p', { class: 'pg-score' }, `${names[0]} ${score[0]} · ${names[1]} ${score[1]}`),
        btn(i + 1 < qs.length ? L(lang, 'Next →', 'अगला →', 'Agla →') : L(lang, 'See result', 'नतीजा देखो', 'Result dekho'), () => { i++; if (i < qs.length) pass(names[who().ans], () => ask('ans')); else end(); }, 'pg-go')));
    };
    const end = () => {
      finished('couple-quiz', { crowd });
      const total = score[0] + score[1], max = qs.length;
      const verdict = total >= 8 ? L(lang, 'You two know each other inside out! 💞', 'आप दोनों एक-दूसरे को बहुत अच्छे से जानते हो! 💞', 'Aap dono ek doosre ko bahut achhe se jaante ho! 💞')
        : total >= 5 ? L(lang, 'Pretty good. A few surprises left! 😄', 'काफ़ी अच्छा। थोड़े सरप्राइज़ बाक़ी हैं! 😄', 'Kaafi achha. Thode surprises baaki hain! 😄')
        : L(lang, 'Time for a long chat over chai ☕', 'चाय पर लंबी बातचीत का समय ☕', 'Chai pe lambi baat ka time ☕');
      stage.replaceChildren(h('div', { class: 'pg-end' }, h('p', { class: 'pg-big', text: `${total} / ${max}` }), h('p', { text: verdict }),
        h('p', { class: 'muted', text: `${names[0]} ${score[0]} · ${names[1]} ${score[1]}` }), btn(L(lang, 'Play again', 'फिर से खेलो', 'Phir se khelo'), () => couplequiz(root, lang), 'pg-go')));
    };
    root.replaceChildren(stage);
    pass(names[0], () => ask('ans'));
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
