// Tapping a "coming soon" tile: show a short note and count the interest, so we know what to build next.
import { track } from './analytics';
import { vote, hasVoted } from './feedback';
let tip: HTMLElement | null = null, timer = 0;
export function initSoon() {
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-soon]');
    if (!b) return;
    const name = b.dataset.name || 'This tool', slug = b.dataset.soon!;
    track('soon_interest', { tool_name: slug });
    tip?.remove(); clearTimeout(timer);
    tip = document.createElement('div'); tip.className = 'soon-tip'; tip.setAttribute('role', 'status');
    const safe = name.replace(/[<>&]/g, '');
    tip.innerHTML = hasVoted(slug)
      ? `<span>${safe} is coming soon. Your vote is in ✓</span>`
      : `<span>${safe} is coming soon.</span><button type="button" class="vote">👍 Vote for it</button>`;
    tip.querySelector('.vote')?.addEventListener('click', () => {
      vote(slug);
      tip!.innerHTML = `<span>Vote counted ✓ Most-voted tools launch first.</span>`;
      clearTimeout(timer); timer = window.setTimeout(() => tip?.remove(), 3000);
    });
    document.body.appendChild(tip);
    timer = window.setTimeout(() => tip?.remove(), 6000);
  });
}

/** A short dark note at the bottom of the screen (same look as the coming-soon note). */
export function toast(text: string, ms = 2500) {
  tip?.remove(); clearTimeout(timer);
  tip = document.createElement('div'); tip.className = 'soon-tip'; tip.setAttribute('role', 'status');
  tip.textContent = text;
  document.body.appendChild(tip);
  timer = window.setTimeout(() => tip?.remove(), ms);
}
