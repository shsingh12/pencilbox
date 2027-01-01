// Board games: tic-tac-toe, connect four, dots and boxes, snakes and ladders, memory match.
import { h, seg, started, finished, shuffle, randInt, COLORS, delay, type Lang } from './core';

type Mode = 'cpu' | 'two';
type Level = 'easy' | 'hard';
const L = (lang: Lang, en: string, hi: string, hg: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg);

/** Setup row shared by the 2-player board games. */
function setup(root: HTMLElement, lang: Lang, go: (mode: Mode, level: Level) => void) {
  let mode: Mode = 'cpu', level: Level = 'easy';
  const lv = seg<Level>([{ v: 'easy', label: L(lang, 'Easy', 'आसान', 'Easy') }, { v: 'hard', label: L(lang, 'Hard', 'मुश्किल', 'Hard') }], level, (v) => (level = v), 'Level');
  const lvWrap = h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Computer level', 'कंप्यूटर का लेवल', 'Computer level') }), lv);
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Play', 'खेलो', 'Khelo') }),
      seg<Mode>([{ v: 'cpu', label: L(lang, 'Vs computer', 'कंप्यूटर से', 'Computer se') }, { v: 'two', label: L(lang, '2 players', '2 खिलाड़ी', '2 players') }], mode, (v) => { mode = v; lvWrap.hidden = v !== 'cpu'; }, 'Mode')),
    lvWrap,
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Start', 'शुरू करो', 'Start karo'), onclick: () => go(mode, level) }),
  ));
}

function status(lang: Lang) { return h('p', { class: 'pg-status', 'aria-live': 'polite' }); }
function actions(...btns: HTMLElement[]) { return h('div', { class: 'pg-actions' }, ...btns); }
function btn(text: string, onclick: () => void, cls = 'pg-btn') { return h('button', { type: 'button', class: cls, text, onclick }); }

/* ============ Tic-tac-toe ============ */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function tttWinner(b: string[]) {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { p: b[a], line: [a, c, d] };
  return b.every(Boolean) ? { p: 'draw', line: [] } : null;
}
function minimax(b: string[], me: string, turn: string): number {
  const w = tttWinner(b);
  if (w) return w.p === 'draw' ? 0 : w.p === me ? 10 : -10;
  const scores: number[] = [];
  b.forEach((v, i) => { if (!v) { b[i] = turn; scores.push(minimax(b, me, turn === 'X' ? 'O' : 'X') * 0.9); b[i] = ''; } });
  return turn === me ? Math.max(...scores) : Math.min(...scores);
}
function tttMove(b: string[], me: string, level: Level) {
  const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  const opp = me === 'X' ? 'O' : 'X';
  const wins = (p: string) => free.find((i) => { b[i] = p; const w = tttWinner(b)?.p === p; b[i] = ''; return w; });
  if (level === 'easy') { const w = wins(me); if (w !== undefined && Math.random() < 0.7) return w; return free[randInt(free.length)]; }
  let best = -Infinity, pickI = free[0];
  for (const i of shuffle(free)) { b[i] = me; const s = minimax(b, me, opp); b[i] = ''; if (s > best) { best = s; pickI = i; } }
  return pickI;
}
export function tictactoe(root: HTMLElement, lang: Lang) {
  setup(root, lang, (mode, level) => {
    started('tic-tac-toe', { mode, level });
    let b = Array(9).fill(''), turn = 'X', over = false, busy = false;
    const st = status(lang);
    const grid = h('div', { class: 'pg-ttt', role: 'grid' });
    const cells = b.map((_, i) => h('button', { type: 'button', class: 'pg-cell', 'aria-label': `Square ${i + 1}`, onclick: () => play(i) }));
    grid.append(...cells);
    const name = (p: string) => (mode === 'cpu' ? (p === 'X' ? L(lang, 'You', 'आप', 'Aap') : L(lang, 'Computer', 'कंप्यूटर', 'Computer')) : `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${p}`);
    const draw = () => {
      cells.forEach((c, i) => { c.textContent = b[i]; c.dataset.p = b[i]; c.disabled = over || !!b[i] || busy; });
      const w = tttWinner(b);
      if (w) { over = true; w.line.forEach((i) => cells[i].classList.add('win')); st.textContent = w.p === 'draw' ? L(lang, 'It’s a draw!', 'बराबरी!', 'Draw ho gaya!') : `${name(w.p)} ${L(lang, 'won! 🎉', 'जीते! 🎉', 'jeet gaye! 🎉')}`; cells.forEach((c) => (c.disabled = true)); finished('tic-tac-toe', { result: w.p }); }
      else st.textContent = `${name(turn)} ${L(lang, '— your turn', '— आपकी बारी', '— aapki baari')} (${turn})`;
    };
    const play = async (i: number) => {
      if (over || b[i] || busy) return;
      b[i] = turn; turn = turn === 'X' ? 'O' : 'X'; draw();
      if (!over && mode === 'cpu' && turn === 'O') { busy = true; draw(); await delay(450); busy = false; b[tttMove(b, 'O', level)] = 'O'; turn = 'X'; draw(); }
    };
    const reset = () => { b = Array(9).fill(''); turn = 'X'; over = false; cells.forEach((c) => c.classList.remove('win')); draw(); };
    root.replaceChildren(st, grid, actions(btn(L(lang, 'Play again', 'फिर से खेलो', 'Phir se khelo'), reset), btn(L(lang, 'Change settings', 'सेटिंग बदलो', 'Settings badlo'), () => tictactoe(root, lang), 'pg-btn ghost')));
    draw();
  });
}

/* ============ Connect four ============ */
const R = 6, C = 7;
function c4Win(g: number[][], p: number) {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of dirs) {
    const cells: [number, number][] = [];
    for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C || g[rr][cc] !== p) break; cells.push([rr, cc]); }
    if (cells.length === 4) return cells;
  }
  return null;
}
const dropRow = (g: number[][], c: number) => { for (let r = R - 1; r >= 0; r--) if (!g[r][c]) return r; return -1; };
function c4Score(g: number[][], p: number) {
  const o = 3 - p; let s = 0;
  for (let r = 0; r < R; r++) if (g[r][3] === p) s += 3;
  const win = (a: number[]) => { const m = a.filter((x) => x === p).length, e = a.filter((x) => !x).length, n = a.filter((x) => x === o).length;
    if (m === 4) return 100; if (m === 3 && e === 1) return 5; if (m === 2 && e === 2) return 2; if (n === 3 && e === 1) return -4; return 0; };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c + 3 < C) s += win([0, 1, 2, 3].map((k) => g[r][c + k]));
    if (r + 3 < R) s += win([0, 1, 2, 3].map((k) => g[r + k][c]));
    if (r + 3 < R && c + 3 < C) s += win([0, 1, 2, 3].map((k) => g[r + k][c + k]));
    if (r + 3 < R && c - 3 >= 0) s += win([0, 1, 2, 3].map((k) => g[r + k][c - k]));
  }
  return s;
}
function c4Search(g: number[][], depth: number, a: number, b: number, max: boolean): number {
  if (c4Win(g, 2)) return 100000 + depth; if (c4Win(g, 1)) return -100000 - depth;
  const cols = [3, 2, 4, 1, 5, 0, 6].filter((c) => dropRow(g, c) >= 0);
  if (!depth || !cols.length) return c4Score(g, 2);
  let best = max ? -Infinity : Infinity;
  for (const c of cols) {
    const r = dropRow(g, c); g[r][c] = max ? 2 : 1;
    const v = c4Search(g, depth - 1, a, b, !max); g[r][c] = 0;
    if (max) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); }
    if (a >= b) break;
  }
  return best;
}
function c4Move(g: number[][], level: Level) {
  const cols = [3, 2, 4, 1, 5, 0, 6].filter((c) => dropRow(g, c) >= 0);
  const test = (c: number, p: number) => { const r = dropRow(g, c); g[r][c] = p; const w = !!c4Win(g, p); g[r][c] = 0; return w; };
  if (level === 'easy') {
    const w = cols.find((c) => test(c, 2)); if (w !== undefined) return w;
    const bl = cols.find((c) => test(c, 1)); if (bl !== undefined && Math.random() < 0.6) return bl;
    return cols[randInt(cols.length)];
  }
  let best = -Infinity, pickC = cols[0];
  for (const c of cols) { const r = dropRow(g, c); g[r][c] = 2; const v = c4Search(g, 4, -Infinity, Infinity, false); g[r][c] = 0; if (v > best) { best = v; pickC = c; } }
  return pickC;
}
export function connectfour(root: HTMLElement, lang: Lang) {
  setup(root, lang, (mode, level) => {
    started('connect-four', { mode, level });
    let g = Array.from({ length: R }, () => Array(C).fill(0)), turn = 1, over = false, busy = false;
    const st = status(lang);
    const board = h('div', { class: 'pg-c4' });
    const cols = Array.from({ length: C }, (_, c) => {
      const col = h('button', { type: 'button', class: 'pg-c4col', 'aria-label': `Column ${c + 1}`, onclick: () => play(c) });
      for (let r = 0; r < R; r++) col.append(h('i'));
      return col;
    });
    board.append(...cols);
    const name = (p: number) => (mode === 'cpu' ? (p === 1 ? L(lang, 'You', 'आप', 'Aap') : L(lang, 'Computer', 'कंप्यूटर', 'Computer')) : `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${p}`);
    const dot = (p: number) => `<b class="pg-dot" style="background:${COLORS[p === 1 ? 0 : 1]}"></b>`;
    const draw = (winCells: [number, number][] | null = null) => {
      cols.forEach((col, c) => { col.disabled = over || busy || dropRow(g, c) < 0; col.querySelectorAll('i').forEach((i, r) => { (i as HTMLElement).dataset.p = String(g[r][c]); i.classList.toggle('win', !!winCells?.some(([rr, cc]) => rr === r && cc === c)); }); });
    };
    const check = () => {
      const w = c4Win(g, 1) || c4Win(g, 2);
      if (w) { over = true; const p = g[w[0][0]][w[0][1]]; st.innerHTML = `${dot(p)} ${name(p)} ${L(lang, 'won! 🎉', 'जीते! 🎉', 'jeet gaye! 🎉')}`; draw(w); finished('connect-four', { result: p }); return true; }
      if (g[0].every(Boolean)) { over = true; st.textContent = L(lang, 'It’s a draw!', 'बराबरी!', 'Draw ho gaya!'); draw(); return true; }
      st.innerHTML = `${dot(turn)} ${name(turn)} ${L(lang, '— your turn', '— आपकी बारी', '— aapki baari')}`; draw(); return false;
    };
    const play = async (c: number) => {
      if (over || busy) return; const r = dropRow(g, c); if (r < 0) return;
      g[r][c] = turn; turn = 3 - turn; if (check()) return;
      if (mode === 'cpu' && turn === 2) { busy = true; draw(); await delay(400); const cc = c4Move(g, level); g[dropRow(g, cc)][cc] = 2; busy = false; turn = 1; check(); }
    };
    const reset = () => { g = Array.from({ length: R }, () => Array(C).fill(0)); turn = 1; over = false; check(); };
    root.replaceChildren(st, board, actions(btn(L(lang, 'Play again', 'फिर से खेलो', 'Phir se khelo'), reset), btn(L(lang, 'Change settings', 'सेटिंग बदलो', 'Settings badlo'), () => connectfour(root, lang), 'pg-btn ghost')));
    check();
  });
}

/* ============ Dots and boxes ============ */
export function dotsboxes(root: HTMLElement, lang: Lang) {
  setup(root, lang, (mode, level) => {
    started('dots-and-boxes', { mode, level });
    const N = 4; // boxes per side
    type Line = { k: 'h' | 'v'; r: number; c: number };
    let hz: number[][], vt: number[][], box: number[][], turn: number, score: number[], over: boolean, busy = false;
    const st = status(lang);
    const SZ = 60, PAD = 14, W = N * SZ + PAD * 2;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${W}`); svg.setAttribute('class', 'pg-dots');
    const name = (p: number) => (mode === 'cpu' ? (p === 1 ? L(lang, 'You', 'आप', 'Aap') : L(lang, 'Computer', 'कंप्यूटर', 'Computer')) : `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${p}`);
    const sides = (r: number, c: number) => [hz[r][c], hz[r + 1][c], vt[r][c], vt[r][c + 1]].filter(Boolean).length;
    const freeLines = () => { const out: Line[] = []; for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) if (!hz[r][c]) out.push({ k: 'h', r, c }); for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) if (!vt[r][c]) out.push({ k: 'v', r, c }); return out; };
    const boxesOf = (l: Line) => (l.k === 'h' ? [[l.r - 1, l.c], [l.r, l.c]] : [[l.r, l.c - 1], [l.r, l.c]]).filter(([r, c]) => r >= 0 && c >= 0 && r < N && c < N);
    const set = (l: Line, v: number) => { (l.k === 'h' ? hz : vt)[l.r][l.c] = v; };
    const draw = () => {
      const p: string[] = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (box[r][c]) p.push(`<rect x="${PAD + c * SZ + 4}" y="${PAD + r * SZ + 4}" width="${SZ - 8}" height="${SZ - 8}" rx="8" fill="${COLORS[box[r][c] - 1]}" opacity=".25"/><text x="${PAD + c * SZ + SZ / 2}" y="${PAD + r * SZ + SZ / 2 + 7}" text-anchor="middle" font-weight="900" font-size="20" fill="${COLORS[box[r][c] - 1]}">${box[r][c] === 1 ? 'A' : 'B'}</text>`);
      const line = (k: 'h' | 'v', r: number, c: number, v: number) => {
        const x1 = PAD + c * SZ, y1 = PAD + r * SZ, x2 = k === 'h' ? x1 + SZ : x1, y2 = k === 'h' ? y1 : y1 + SZ;
        const hit = k === 'h' ? `<rect x="${x1 + 6}" y="${y1 - 12}" width="${SZ - 12}" height="24"` : `<rect x="${x1 - 12}" y="${y1 + 6}" width="24" height="${SZ - 12}"`;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${v ? COLORS[v - 1] : 'currentColor'}" stroke-opacity="${v ? 1 : .14}" stroke-width="${v ? 6 : 4}" stroke-linecap="round"/>` + (v ? '' : `${hit} fill="transparent" class="hit" data-k="${k}" data-r="${r}" data-c="${c}" tabindex="0" role="button" aria-label="Line"/>`);
      };
      for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) p.push(line('h', r, c, hz[r][c]));
      for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) p.push(line('v', r, c, vt[r][c]));
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) p.push(`<circle cx="${PAD + c * SZ}" cy="${PAD + r * SZ}" r="6" fill="currentColor"/>`);
      svg.innerHTML = p.join('');
      const s = `<b style="color:${COLORS[0]}">A ${score[0]}</b> · <b style="color:${COLORS[1]}">B ${score[1]}</b>`;
      if (over) { const w = score[0] === score[1] ? 0 : score[0] > score[1] ? 1 : 2; st.innerHTML = `${s} — ${w ? `${name(w)} ${L(lang, 'won! 🎉', 'जीते! 🎉', 'jeet gaye! 🎉')}` : L(lang, 'It’s a draw!', 'बराबरी!', 'Draw ho gaya!')}`; }
      else st.innerHTML = `${s} — <span style="color:${COLORS[turn - 1]}">${name(turn)} (${turn === 1 ? 'A' : 'B'})</span> ${L(lang, 'to play', 'की बारी', 'ki baari')}`;
    };
    /** Returns true if the move closed a box (same player goes again). */
    const apply = (l: Line) => {
      set(l, turn); let closed = false;
      for (const [r, c] of boxesOf(l)) if ([hz[r][c], hz[r + 1][c], vt[r][c], vt[r][c + 1]].every(Boolean) && !box[r][c]) { box[r][c] = turn; score[turn - 1]++; closed = true; }
      if (score[0] + score[1] === N * N) { over = true; finished('dots-and-boxes'); }
      if (!closed) turn = 3 - turn;
      return closed;
    };
    const cpuPick = (): Line => {
      const free = shuffle(freeLines());
      const completes = free.find((l) => boxesOf(l).some(([r, c]) => sides(r, c) === 3));
      if (completes && (level === 'hard' || Math.random() < 0.6)) return completes;
      if (level === 'easy') return free[0];
      const safe = free.filter((l) => boxesOf(l).every(([r, c]) => sides(r, c) < 2));
      if (safe.length) return safe[0];
      // Give away the fewest boxes: play each line, then let the opponent take every box it can.
      const gift = (l: Line) => {
        const H = hz.map((x) => x.slice()), V = vt.map((x) => x.slice()); set(l, 9); let n = 0, more = true;
        while (more) { more = false; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (sides(r, c) === 3) {
          if (!hz[r][c]) hz[r][c] = 9; else if (!hz[r + 1][c]) hz[r + 1][c] = 9; else if (!vt[r][c]) vt[r][c] = 9; else vt[r][c + 1] = 9; n++; more = true; } }
        hz = H; vt = V; return n;
      };
      let best = free[0], bestN = Infinity;
      for (const l of free) { const n = gift(l); if (n < bestN) { bestN = n; best = l; } }
      return best;
    };
    const cpuTurn = async () => {
      while (!over && mode === 'cpu' && turn === 2) { busy = true; await delay(420); apply(cpuPick()); draw(); }
      busy = false;
    };
    svg.addEventListener('click', (e) => {
      const t = (e.target as Element).closest('.hit') as SVGElement | null; if (!t || busy || over) return;
      apply({ k: t.dataset.k as 'h' | 'v', r: +t.dataset.r!, c: +t.dataset.c! }); draw(); cpuTurn();
    });
    svg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).classList.contains('hit')) { e.preventDefault(); (e.target as SVGElement).dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    const reset = () => {
      hz = Array.from({ length: N + 1 }, () => Array(N).fill(0)); vt = Array.from({ length: N }, () => Array(N + 1).fill(0));
      box = Array.from({ length: N }, () => Array(N).fill(0)); turn = 1; score = [0, 0]; over = false; busy = false; draw();
    };
    root.replaceChildren(st, h('div', { class: 'pg-dots-wrap' }, svg as any), h('p', { class: 'pg-tip', text: L(lang, 'Tap between two dots to draw a line. Close a box to score and play again.', 'दो बिंदुओं के बीच टैप करके लाइन खींचो। डिब्बा पूरा करो तो पॉइंट और एक और बारी।', 'Do dots ke beech tap karke line kheecho. Box poora karo toh point aur ek aur baari.') }),
      actions(btn(L(lang, 'Play again', 'फिर से खेलो', 'Phir se khelo'), reset), btn(L(lang, 'Change settings', 'सेटिंग बदलो', 'Settings badlo'), () => dotsboxes(root, lang), 'pg-btn ghost')));
    reset();
  });
}

/* ============ Snakes and ladders ============ */
const JUMPS: Record<number, number> = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92, // ladders
  27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 }; // snakes
export function snakes(root: HTMLElement, lang: Lang) {
  let players = 2, cpu = 1;
  const cpuSeg = () => seg<number>(Array.from({ length: players }, (_, i) => ({ v: i, label: String(i) })), Math.min(cpu, players - 1), (v) => (cpu = v), 'Computer players');
  let cpuWrap = h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'How many are the computer?', 'इनमें कितने कंप्यूटर?', 'Inmein kitne computer?') }), cpuSeg());
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Players', 'खिलाड़ी', 'Players') }),
      seg<number>([1, 2, 3, 4].map((n) => ({ v: n, label: String(n) })), players, (v) => { players = v; if (v === 1) cpu = 1; cpu = Math.min(cpu, v - 1 || 0); const nw = h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'How many are the computer?', 'इनमें कितने कंप्यूटर?', 'Inmein kitne computer?') }), cpuSeg()); nw.hidden = v === 1; cpuWrap.replaceWith(nw); cpuWrap = nw; }, 'Players')),
    cpuWrap,
    h('p', { class: 'pg-tip', text: L(lang, '1 player plays against the computer.', '1 खिलाड़ी हो तो कंप्यूटर से खेलेगा।', '1 player ho toh computer se khelega.') }),
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Start', 'शुरू करो', 'Start karo'), onclick: () => start() })));

  const start = () => {
    const total = players === 1 ? 2 : players;
    const nCpu = players === 1 ? 1 : cpu;
    const isCpu = (i: number) => i >= total - nCpu;
    const names = Array.from({ length: total }, (_, i) => (isCpu(i) ? `${L(lang, 'Computer', 'कंप्यूटर', 'Computer')}${nCpu > 1 ? ' ' + (i - (total - nCpu) + 1) : ''}` : `${L(lang, 'Player', 'खिलाड़ी', 'Player')} ${i + 1}`));
    started('snakes-and-ladders', { players: total, cpu: nCpu });
    let pos = Array(total).fill(0), turn = 0, over = false, busy = false;
    const st = status(lang);
    const cellXY = (n: number) => { const i = n - 1, row = Math.floor(i / 10), col = row % 2 ? 9 - (i % 10) : i % 10; return [col * 40 + 20, (9 - row) * 40 + 20]; };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 400 400'); svg.setAttribute('class', 'pg-snl');
    let base = '';
    for (let n = 1; n <= 100; n++) { const [x, y] = cellXY(n); base += `<rect x="${x - 20}" y="${y - 20}" width="40" height="40" fill="${(Math.floor((n - 1) / 10) + n) % 2 ? '#EEF0FF' : '#fff'}"/><text x="${x - 16}" y="${y - 8}" font-size="9" font-weight="800" fill="#4A4680">${n}</text>`; }
    for (const [a, b] of Object.entries(JUMPS)) {
      const [x1, y1] = cellXY(+a), [x2, y2] = cellXY(b);
      if (b > +a) { const dx = (y2 - y1), dy = -(x2 - x1), len = Math.hypot(dx, dy) || 1, ox = (dx / len) * 6, oy = (dy / len) * 6;
        base += `<g stroke="#B7791F" stroke-width="3" stroke-linecap="round"><line x1="${x1 + ox}" y1="${y1 + oy}" x2="${x2 + ox}" y2="${y2 + oy}"/><line x1="${x1 - ox}" y1="${y1 - oy}" x2="${x2 - ox}" y2="${y2 - oy}"/></g>`;
        const steps = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
        for (let s = 1; s < steps; s++) { const t = s / steps, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t; base += `<line x1="${cx + ox}" y1="${cy + oy}" x2="${cx - ox}" y2="${cy - oy}" stroke="#B7791F" stroke-width="2.5"/>`; }
      } else { const mx = (x1 + x2) / 2 + 24, my = (y1 + y2) / 2;
        base += `<path d="M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" stroke="#13A37A" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="${x1}" cy="${y1}" r="6" fill="#0E7A5B"/><circle cx="${x1 - 2}" cy="${y1 - 2}" r="1.4" fill="#fff"/>`; }
    }
    const dieEl = h('div', { class: 'pg-die', 'aria-live': 'polite', text: '🎲' });
    const rollBtn = btn(L(lang, 'Roll the dice', 'पासा फेंको', 'Dice phenko'), () => turnPlay(), 'pg-go');
    const draw = () => {
      let tokens = '';
      pos.forEach((p, i) => { if (!p) return; const [x, y] = cellXY(p); const off = [[-8, -8], [8, -8], [-8, 8], [8, 8]][i]; tokens += `<circle cx="${x + off[0]}" cy="${y + off[1]}" r="8" fill="${COLORS[i]}" stroke="#fff" stroke-width="2.5"/>`; });
      svg.innerHTML = base + tokens;
      const list = names.map((n, i) => `<span style="color:${COLORS[i]};font-weight:${i === turn && !over ? 900 : 700}">● ${n}: ${pos[i] || L(lang, 'start', 'शुरू', 'start')}</span>`).join(' &nbsp; ');
      st.innerHTML = list;
      rollBtn.disabled = over || busy || isCpu(turn);
      rollBtn.textContent = over ? L(lang, 'Game over', 'खेल ख़त्म', 'Game khatam') : isCpu(turn) ? `${names[turn]}…` : `${names[turn]}: ${L(lang, 'Roll the dice', 'पासा फेंको', 'dice phenko')}`;
    };
    const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    const turnPlay = async () => {
      if (over || busy) return; busy = true; draw();
      for (let k = 0; k < 6; k++) { dieEl.textContent = faces[randInt(6)]; await delay(70); }
      const d = randInt(6) + 1; dieEl.textContent = `${faces[d - 1]} ${d}`;
      let msg = '';
      if (pos[turn] + d <= 100) {
        for (let s = 0; s < d; s++) { pos[turn]++; draw(); await delay(120); }
        const j = JUMPS[pos[turn]];
        if (j) { msg = j > pos[turn] ? L(lang, ' Ladder! 🪜', ' सीढ़ी! 🪜', ' Seedhi! 🪜') : L(lang, ' Snake! 🐍', ' साँप! 🐍', ' Saanp! 🐍'); await delay(250); pos[turn] = j; }
      } else msg = L(lang, ' Need the exact number to reach 100.', ' 100 पर पहुँचने के लिए सही नंबर चाहिए।', ' 100 tak exact number chahiye.');
      dieEl.textContent = `${faces[d - 1]} ${d}${msg}`;
      if (pos[turn] === 100) { over = true; busy = false; draw(); st.innerHTML += `<br><b>${names[turn]} ${L(lang, 'won! 🎉', 'जीते! 🎉', 'jeet gaye! 🎉')}</b>`; finished('snakes-and-ladders'); return; }
      if (d !== 6) turn = (turn + 1) % total; // a six gives another roll
      busy = false; draw();
      if (isCpu(turn)) { await delay(650); turnPlay(); }
    };
    root.replaceChildren(st, h('div', { class: 'pg-snl-wrap' }, svg as any), h('div', { class: 'pg-dice-row' }, dieEl, rollBtn),
      h('p', { class: 'pg-tip', text: L(lang, 'A six gives you one more roll.', '6 आए तो एक और बारी।', '6 aaye toh ek aur baari.') }),
      actions(btn(L(lang, 'New game', 'नया खेल', 'Naya game'), () => snakes(root, lang), 'pg-btn ghost')));
    draw();
    if (isCpu(0)) turnPlay();
  };
}

/* ============ Memory match ============ */
const EMO = ['🍕', '🎈', '🐶', '🌻', '🚀', '🍩', '🎸', '⚽', '🦋', '🍉', '🎁', '🐱'];
export function memory(root: HTMLElement, lang: Lang) {
  let players = 1, size = 16;
  root.replaceChildren(h('div', { class: 'pg-setup' },
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Players', 'खिलाड़ी', 'Players') }), seg<number>([1, 2, 3, 4].map((n) => ({ v: n, label: String(n) })), players, (v) => (players = v))),
    h('div', { class: 'pg-field' }, h('span', { text: L(lang, 'Cards', 'कार्ड', 'Cards') }), seg<number>([{ v: 12, label: '12' }, { v: 16, label: '16' }, { v: 24, label: '24' }], size, (v) => (size = v))),
    h('button', { type: 'button', class: 'pg-go', text: L(lang, 'Start', 'शुरू करो', 'Start karo'), onclick: () => start() })));
  const start = () => {
    started('memory-match', { players, size });
    const deck = shuffle(EMO.slice(0, size / 2).flatMap((e) => [e, e]));
    const done = new Set<number>(); let open: number[] = [], turn = 0, moves = 0, busy = false; const score = Array(players).fill(0);
    const st = status(lang);
    const grid = h('div', { class: 'pg-mem', style: `--cols:${size === 24 ? 6 : 4}` });
    const cards = deck.map((e, i) => h('button', { type: 'button', class: 'pg-card', 'aria-label': `Card ${i + 1}`, onclick: () => flip(i) }, h('span', { text: e })));
    grid.append(...cards);
    const draw = () => {
      cards.forEach((c, i) => { const up = done.has(i) || open.includes(i); c.classList.toggle('up', up); c.classList.toggle('done', done.has(i)); c.disabled = done.has(i) || busy; c.setAttribute('aria-label', up ? deck[i] : `Card ${i + 1}`); });
      if (done.size === deck.length) {
        finished('memory-match', { moves });
        if (players === 1) st.textContent = `${L(lang, 'Done in', 'पूरा हुआ', 'Ho gaya')} ${moves} ${L(lang, 'moves! 🎉', 'चालों में! 🎉', 'moves mein! 🎉')}`;
        else { const m = Math.max(...score), win = score.map((s, i) => (s === m ? i + 1 : 0)).filter(Boolean); st.innerHTML = score.map((s, i) => `<b style="color:${COLORS[i]}">P${i + 1}: ${s}</b>`).join(' · ') + ` — ${win.length > 1 ? L(lang, 'Tie!', 'बराबरी!', 'Tie!') : `P${win[0]} ${L(lang, 'wins! 🎉', 'जीते! 🎉', 'jeet gaye! 🎉')}`}`; }
      } else if (players === 1) st.textContent = `${L(lang, 'Moves', 'चालें', 'Moves')}: ${moves}`;
      else st.innerHTML = score.map((s, i) => `<b style="color:${COLORS[i]};${i === turn ? 'text-decoration:underline' : ''}">P${i + 1}: ${s}</b>`).join(' · ') + ` — P${turn + 1} ${L(lang, 'to play', 'की बारी', 'ki baari')}`;
    };
    const flip = async (i: number) => {
      if (busy || done.has(i) || open.includes(i)) return;
      open.push(i); draw();
      if (open.length < 2) return;
      moves++; const [a, b] = open;
      if (deck[a] === deck[b]) { done.add(a); done.add(b); score[turn]++; open = []; draw(); return; }
      busy = true; draw(); await delay(800); open = []; busy = false; turn = (turn + 1) % players; draw();
    };
    root.replaceChildren(st, grid, actions(btn(L(lang, 'New game', 'नया खेल', 'Naya game'), () => memory(root, lang), 'pg-btn ghost')));
    draw();
  };
}
