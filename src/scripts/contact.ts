// Contact address, put together in the browser so simple email-harvesting bots don't pick it up from the HTML.
const USER = 'shreya.singhsh9812', HOST = ['gmail', 'com'].join('.');
export const EMAIL = `${USER}@${HOST}`;
export const mailto = (subject: string, body = '') =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
/** Fill every [data-email] element: text shows the address, links get a mailto (optional data-subject). */
export function fillEmails() {
  document.querySelectorAll<HTMLElement>('[data-email]').forEach((el) => {
    if (el.dataset.email !== 'link-only') el.textContent = EMAIL;
    if (el instanceof HTMLAnchorElement) el.href = mailto(el.dataset.subject || 'Pencil Box', el.dataset.body || '');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((b) => b.addEventListener('click', async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied ✓'; } catch { b.textContent = EMAIL; }
    setTimeout(() => (b.textContent = label), 1800);
  }));
}
