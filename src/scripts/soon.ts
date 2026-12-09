// Tapping a "coming soon" tile: show a short note and count the interest, so we know what to build next.
import { track } from './analytics';
import { mailto } from './contact';
let tip: HTMLElement | null = null, timer = 0;
export function initSoon() {
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-soon]');
    if (!b) return;
    const name = b.dataset.name || 'This tool', slug = b.dataset.soon!;
    track('soon_interest', { tool_name: slug });
    tip?.remove(); clearTimeout(timer);
    tip = document.createElement('div'); tip.className = 'soon-tip'; tip.setAttribute('role', 'status');
    tip.innerHTML = `<span>${name.replace(/[<>&]/g, '')} is coming soon.</span><a href="${mailto(`Please build: ${name}`, `Hi Pencil Box team,\n\nI'd use ${name}. Here's what I need it for:\n\n`)}">Want it sooner?</a>`;
    document.body.appendChild(tip);
    timer = window.setTimeout(() => tip?.remove(), 5000);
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
