// Google Analytics 4 events. Only tool names, file types and search words are sent:
// never file names, file contents or text typed into a tool.
type Gtag = (...a: unknown[]) => void;
const g = () => (window as unknown as { gtag?: Gtag }).gtag;
const toolSlug = () => (location.pathname.match(/tools\/([a-z0-9-]+)\.html/) || [])[1] || '';
const sent = new Set<string>();

export function track(name: string, params: Record<string, string | number> = {}) {
  try { g()?.('event', name, params); } catch { /* analytics must never break a tool */ }
}
/** First real use of a tool on this page. */
export function trackUse(slug: string) {
  if (sent.has('use:' + slug)) return;
  sent.add('use:' + slug);
  track('tool_used', { tool_name: slug });
}
export function trackDownload(filename: string) {
  const ext = (filename.match(/\.([a-z0-9]{2,5})$/i) || [])[1]?.toLowerCase() || 'file';
  track('file_downloaded', { tool_name: toolSlug() || 'home', file_type: ext });
}

/** Searches (after the person pauses typing) and error messages shown by tools. */
export function initAnalytics() {
  let t = 0;
  document.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el || (el.id !== 'q' && !el.hasAttribute('data-search-input'))) return;
    clearTimeout(t);
    const term = el.value.trim().toLowerCase().slice(0, 60);
    if (term.length < 2) return;
    t = window.setTimeout(() => { if (!sent.has('s:' + term)) { sent.add('s:' + term); track('search', { search_term: term }); } }, 1500);
  });
  // Searches that found no ready tool: either we need that tool, or we need that word as an alias.
  window.addEventListener('pb:search-gap', (e) => {
    const { term, soon } = (e as CustomEvent).detail as { term: string; soon: string };
    if (!sent.has('g:' + term)) { sent.add('g:' + term); track('search_no_tool', { search_term: term, tool_name: soon || 'none' }); }
  });
  // Searches that only matched through a typo or partial word: add the typed word to aliases.json.
  window.addEventListener('pb:search-typo', (e) => {
    const { term, tool } = (e as CustomEvent).detail as { term: string; tool: string };
    if (!sent.has('f:' + term)) { sent.add('f:' + term); track('search_fuzzy', { search_term: term, tool_name: tool }); }
  });
  // Which result people pick for what they typed (helps rank results).
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.sres a[href*="tools/"]');
    if (!a) return;
    const input = (document.getElementById('q') as HTMLInputElement)?.value || (document.querySelector('[data-search-input]') as HTMLInputElement)?.value || '';
    track('search_select', { search_term: input.trim().toLowerCase().slice(0, 60), tool_name: a.href.split('/').pop()!.replace('.html', '') });
  });
  const tool = toolSlug();
  if (!tool) return;
  // A tool showing an error message (only the fact that it happened, not the message)
  new MutationObserver((ms) => {
    for (const m of ms) {
      const el = m.target as HTMLElement;
      if (el.classList?.contains('im-msg') && el.classList.contains('err') && el.textContent?.trim()) {
        if (!sent.has('err:' + tool)) { sent.add('err:' + tool); track('tool_error', { tool_name: tool }); }
      }
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
}
