// Google Analytics 4 events. Only tool names, file types and search words are sent:
// never file names, file contents or text typed into a tool.
// The same events also go to PostHog (product analytics, US cloud): no autocapture, no session
// recording, no cookies (an anonymous id in localStorage). Both are switched off by pb.noga.
type Gtag = (...a: unknown[]) => void;
const g = () => (window as unknown as { gtag?: Gtag }).gtag;
const PH_KEY = 'phc_zvRDmjHu7W6WTkLEDavMZRTK8LoqCie76HtCcKS8csaA';
const optedOut = () => { try { return localStorage.getItem('pb.noga') === '1'; } catch { return false; } };
type PH = { capture: (n: string, p?: Record<string, unknown>) => void };
let ph: PH | null = null;
const queue: [string, Record<string, string | number>][] = [];
function loadPostHog() {
  if (optedOut() || /localhost|127\.0\.0\.1/.test(location.hostname)) return;
  import('posthog-js/dist/module.slim').then(({ default: posthog }) => {
    posthog.init(PH_KEY, {
      api_host: 'https://us.i.posthog.com',
      defaults: '2025-05-24',
      persistence: 'localStorage',
      person_profiles: 'identified_only',
      autocapture: false,
      capture_dead_clicks: false,
      disable_session_recording: true,
      disable_surveys: true,
      enable_heatmaps: false,
      capture_pageview: true,
      capture_pageleave: true,
      mask_all_text: true,
      mask_all_element_attributes: true,
    });
    ph = posthog as unknown as PH;
    posthog.register({ app: (matchMedia('(display-mode: standalone)').matches ? 'installed' : 'web') });
    for (const [n, p] of queue.splice(0)) ph.capture(n, p);
  }).catch(() => { /* blocked by an ad blocker: fine */ });
}
const toolSlug = () => (location.pathname.match(/tools\/([a-z0-9-]+)\.html/) || [])[1] || '';
const sent = new Set<string>();

export function track(name: string, params: Record<string, string | number> = {}) {
  try { g()?.('event', name, params); } catch { /* analytics must never break a tool */ }
  try { if (ph) ph.capture(name, params); else if (!optedOut() && queue.length < 50) queue.push([name, params]); } catch {}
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
  // Load PostHog after the page is idle so tools open just as fast.
  const later = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => void }).requestIdleCallback;
  if (later) later(loadPostHog, { timeout: 4000 }); else setTimeout(loadPostHog, 2000);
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
  // A tool showing an error message (only the fact that it happened, not the message).
  // Tools show errors in different ways: an .im-msg / .msg / .cp-msg line that gets the 'err' class,
  // or a new <p class="err"> / <p class="mt-err"> put into the result box. Any such element with some text counts.
  const isErr = (n: Node | null): boolean => {
    const el = n as HTMLElement | null;
    return !!el && el.nodeType === 1 && (!!el.classList?.contains('err') || !!el.classList?.contains('mt-err')) && !!el.textContent?.trim();
  };
  const report = () => { if (!sent.has('err:' + tool)) { sent.add('err:' + tool); track('tool_error', { tool_name: tool }); } };
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'attributes' ? isErr(m.target) : isErr(m.target) || [...m.addedNodes].some((n) => isErr(n) || (n.nodeType === 1 && [...(n as Element).querySelectorAll('.err, .mt-err')].some(isErr)))) {
        report(); return;
      }
    }
  }).observe(document.querySelector('main') || document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
}
